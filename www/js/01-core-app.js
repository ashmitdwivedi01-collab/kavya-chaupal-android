/* KAVYA CHAUPAL v1.0.0 — MODULE JS 01: CORE APP, FIREBASE SYNC, POEMS, POETS, ADMINS, CORNER, EVENTS, EBOOKS & VIDEOS */
window.addEventListener("error", function() {
  try {
    var sp = document.getElementById("splash-screen");
    if (sp) sp.classList.add("hide");
  } catch (e) {}
});

var firebaseConfig = {
  apiKey: "AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw",
  authDomain: "kavya-chaupal.firebaseapp.com",
  projectId: "kavya-chaupal",
  storageBucket: "kavya-chaupal.firebasestorage.app",
  messagingSenderId: "535311269440",
  appId: "1:535311269440:web:a8130ebea446ebc6c629a5"
};

var db = null;
var auth = null;
var storage = null;
var cloudStatus = "connecting";

try {
  if (window.firebase) {
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
    try { if (db && typeof db.settings === "function") db.settings({ experimentalAutoDetectLongPolling: true }); } catch (eLp) {}
    auth = firebase.auth();
    try {
      if (auth && firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence) {
        auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function() {});
      }
    } catch (e) {}
    if (typeof firebase.storage === "function") {
      storage = firebase.storage();
    }
    window.kcEnsureFirebaseStorage = function() {
      try {
        if (!storage && window.firebase && typeof firebase.storage === "function") {
          storage = firebase.storage();
        }
      } catch (e) {}
      return storage;
    };
    window.addEventListener("DOMContentLoaded", function() {
      if (typeof window.kcEnsureFirebaseStorage === "function") window.kcEnsureFirebaseStorage();
    });
  }
} catch (e) {
  cloudStatus = "offline";
}

var MOOD_OPTIONS = [
  { id: "प्रेम व श्रृंगार", label: "🌹 प्रेम व श्रृंगार", pal1: "#7B1620", pal2: "#2C070E", accent: "#F7DC8B", text: "#FFF8EA", motif: "🌹" },
  { id: "विरह, तन्हाई व स्मृति", label: "🥀 विरह, तन्हाई व स्मृति", pal1: "#2E1730", pal2: "#120814", accent: "#F3D47E", text: "#FAF0F5", motif: "🥀" },
  { id: "करुणा व संवेदना", label: "🕯️ करुणा व संवेदना", pal1: "#2A1E3D", pal2: "#120D1F", accent: "#F3D47E", text: "#F6EFE2", motif: "🕯️" },
  { id: "माँ, ममता व मातृत्व", label: "🤱 माँ, ममता व मातृत्व", pal1: "#6D2818", pal2: "#2B0E07", accent: "#FDE68A", text: "#FFF9EC", motif: "🤱" },
  { id: "पिता, बेटी व परिवार", label: "👨‍👧 पिता, बेटी व परिवार", pal1: "#5C2C16", pal2: "#241007", accent: "#FCD34D", text: "#FFFBEB", motif: "🏡" },
  { id: "नारी संवेदना व सम्मान", label: "🌺 नारी संवेदना व सम्मान", pal1: "#701A3C", pal2: "#2D0817", accent: "#F9A8D4", text: "#FFF1F5", motif: "🌺" },
  { id: "आधुनिक व सशक्त नारी", label: "✨ आधुनिक व सशक्त नारी", pal1: "#4C1D57", pal2: "#1F0A26", accent: "#FDE047", text: "#FDF4FF", motif: "✨" },
  { id: "देशभक्ति व शौर्य", label: "🇮🇳 देशभक्ति व शौर्य", pal1: "#9A3412", pal2: "#431407", accent: "#FDE047", text: "#FFFBEB", motif: "🇮🇳" },
  { id: "सत्ता से प्रश्न व क्रान्ति", label: "🔥 सत्ता से प्रश्न व क्रान्ति", pal1: "#7F1D1D", pal2: "#2A0808", accent: "#FCA5A5", text: "#FEF2F2", motif: "🔥" },
  { id: "सामाजिक यथार्थ व विद्रूपता", label: "⚖️ सामाजिक यथार्थ व विद्रूपता", pal1: "#334155", pal2: "#0F172A", accent: "#FDE047", text: "#F8FAFC", motif: "⚖️" },
  { id: "किसान, श्रमिक व कर्मयोगी", label: "🌾 किसान, श्रमिक व कर्मयोगी", pal1: "#574118", pal2: "#221807", accent: "#FDE047", text: "#FEFCE8", motif: "🌾" },
  { id: "जीवन-संघर्ष व आशा", label: "🏔️ जीवन-संघर्ष व आशा", pal1: "#1E3A5F", pal2: "#0B192C", accent: "#FCD34D", text: "#F0F9FF", motif: "🏔️" },
  { id: "प्रेरणा व दर्शन", label: "☀️ प्रेरणा व दर्शन", pal1: "#78350F", pal2: "#3B1706", accent: "#FCD34D", text: "#FFFBEB", motif: "☀️" },
  { id: "विचार, चिन्तन व आत्ममंथन", label: "🤔 विचार, चिन्तन व आत्ममंथन", pal1: "#27374D", pal2: "#0F172A", accent: "#E2E8F0", text: "#F8FAFC", motif: "💭" },
  { id: "कवि, कविता व काव्य-मंच", label: "✒️ कवि, कविता व काव्य-मंच", pal1: "#5B1118", pal2: "#220509", accent: "#F7DC8B", text: "#FFF8EA", motif: "✒️" },
  { id: "गुरु, शिक्षक व मित्रता", label: "🤝 गुरु, शिक्षक व मित्रता", pal1: "#4A2E14", pal2: "#1E1207", accent: "#FDE68A", text: "#FFFBEB", motif: "🤝" },
  { id: "भक्ति व आध्यात्म", label: "🙏 भक्ति व आध्यात्म", pal1: "#6B111B", pal2: "#3E0B14", accent: "#F7DC8B", text: "#FFF7E6", motif: "🛕" },
  { id: "श्री राम-सीता भक्ति", label: "🏹 श्री राम-सीता भक्ति", pal1: "#92400E", pal2: "#3B1604", accent: "#FDE047", text: "#FFFBEB", motif: "🏹" },
  { id: "श्री कृष्ण-राधा भक्ति", label: "🪈 श्री कृष्ण-राधा भक्ति", pal1: "#1E3A8A", pal2: "#0D1B44", accent: "#FDE047", text: "#EFF6FF", motif: "🪈" },
  { id: "शिव, हनुमान व शक्ति भक्ति", label: "🔱 शिव, हनुमान व शक्ति भक्ति", pal1: "#581C3E", pal2: "#210716", accent: "#FDBA74", text: "#FFF7ED", motif: "🔱" },
  { id: "सरस्वती, लक्ष्मी व गणेश वन्दना", label: "🪷 सरस्वती, लक्ष्मी व गणेश वन्दना", pal1: "#7C2D12", pal2: "#321006", accent: "#FDE68A", text: "#FFFBEB", motif: "🪷" },
  { id: "ग़ज़ल, रात्रि व चाँदनी", label: "🌙 ग़ज़ल, रात्रि व चाँदनी", pal1: "#1E1B4B", pal2: "#0B0A22", accent: "#FDE68A", text: "#EEF2FF", motif: "🌙" },
  { id: "प्रकृति व ऋतु", label: "🌿 प्रकृति व ऋतु", pal1: "#14532D", pal2: "#052E16", accent: "#FDE68A", text: "#F0FDF4", motif: "🌿" },
  { id: "सावन, वर्षा व वसन्त", label: "🌧️ सावन, वर्षा व वसन्त", pal1: "#115E59", pal2: "#042F2E", accent: "#99F6E4", text: "#F0FDFA", motif: "🌧️" },
  { id: "भारतीय पर्व व लोक-उत्सव", label: "🪔 भारतीय पर्व व लोक-उत्सव", pal1: "#854D0E", pal2: "#361D04", accent: "#FEF08A", text: "#FEFCE8", motif: "🪔" },
  { id: "हास्य व व्यंग्य", label: "🎭 हास्य व व्यंग्य", pal1: "#1E3A8A", pal2: "#172554", accent: "#FDE047", text: "#EFF6FF", motif: "🎭" },
  { id: "बाल साहित्य", label: "🦋 बाल साहित्य", pal1: "#831843", pal2: "#4C0519", accent: "#FDE047", text: "#FFF1F2", motif: "🦋" }
];

var ROLE_OPTIONS = [
  "कवि", "कवयित्री", "गीतकार", "ग़ज़लकार", "दोहाकार", "नवगीतकार", "छंदकार", "कहानीकार / लेखक", "साहित्य प्रेमी पाठक"
];

var LOCATION_TREE = {
  "भारत": {
    "उत्तर प्रदेश": [
      "अंबेडकर नगर", "अमेठी", "अमरोहा", "अयोध्या", "अलीगढ़", "आगरा", "आज़मगढ़",
      "इटावा", "उन्नाव", "एटा", "औरैया", "कन्नौज", "कानपुर देहात", "कानपुर नगर",
      "कासगंज", "कुशीनगर", "कौशाम्बी", "खीरी (लखीमपुर खीरी)", "गाज़ीपुर", "गाज़ियाबाद",
      "गोरखपुर", "गोण्डा", "गोण्डा (मनकापुर)", "गौतम बुद्ध नगर (नोएडा)", "चित्रकूट",
      "चन्दौली", "जालौन", "जौनपुर", "झाँसी", "देवरिया", "पीलीभीत", "प्रतापगढ़",
      "प्रयागराज", "फ़तेहपुर", "फ़र्रूख़ाबाद", "फ़िरोज़ाबाद", "बदायूँ", "बरेली",
      "बलरामपुर", "बलिया", "बस्ती", "बहराइच", "बागपत", "बाँदा", "बाराबंकी",
      "बिजनौर", "बुलन्दशहर", "मऊ", "मथुरा", "महाराजगंज", "महोबा", "मिर्ज़ापुर",
      "मुज़फ़्फ़रनगर", "मुरादाबाद", "मेरठ", "मैनपुरी", "रामपुर", "रायबरेली",
      "लखनऊ", "ललितपुर", "वाराणसी", "शामली", "शाहजहाँपुर", "श्रावस्ती",
      "संभल", "सन्त कबीर नगर", "सन्त रविदास नगर (भदोही)", "सहारनपुर", "सिद्धार्थनगर",
      "सीतापुर", "सुल्तानपुर", "सोनभद्र", "हमीरपुर", "हरदोई", "हाथरस", "हापुड़", "अन्य शहर"
    ],
    "नई दिल्ली (दिल्ली)": [
      "नई दिल्ली", "उत्तरी दिल्ली", "उत्तर पूर्वी दिल्ली", "उत्तर पश्चिमी दिल्ली",
      "दक्षिणी दिल्ली", "दक्षिण पूर्वी दिल्ली", "दक्षिण पश्चिमी दिल्ली",
      "पूर्वी दिल्ली", "पश्चिमी दिल्ली", "मध्य दिल्ली", "शाहदरा", "अन्य शहर"
    ],
    "मध्य प्रदेश": [
      "अशोकनगर", "आगर मालवा", "अलीराजपुर", "अनूपपुर", "इंदौर", "उज्जैन", "उमरिया",
      "कटनी", "खरगोन", "खण्डवा", "गुना", "ग्वालियर", "छतरपुर", "छिंदवाड़ा",
      "जबलपुर", "झाबुआ", "टीकमगढ़", "डिंडोरी", "दतिया", "दमोह", "देवास", "धार",
      "नरसिंहपुर", "नीमच", "निवाड़ी", "पन्ना", "बड़वानी", "बालाघाट", "बुरहानपुर",
      "बैतूल", "भिण्ड", "भोपाल", "मण्डला", "मंदसौर", "मुरैना", "मैहर", "मऊगंज",
      "रतलाम", "रायसेन", "राजगढ़", "रीवा", "विदिशा", "शहडोल", "शाजापुर", "शिवपुरी",
      "श्योपुर", "सतना", "सागर", "सिंगरौली", "सीधी", "सीहोर", "सिवनी", "हरदा",
      "होशंगाबाद (नर्मदापुरम)", "पांढुर्णा", "अन्य शहर"
    ],
    "राजस्थान": [
      "अजमेर", "अलवर", "अनूपगढ़", "बालोतरा", "बांसवाड़ा", "बाराँ", "बाड़मेर", "ब्यावर",
      "भरतपुर", "भीलवाड़ा", "बीकानेर", "बूंदी", "चित्तौड़गढ़", "चूरू", "दौसा", "डीग",
      "डीडवाना-कुचामन", "धौलपुर", "दूदू", "डूंगरपुर", "गंगानगर", "गंगापुर सिटी",
      "हनुमानगढ़", "जयपुर", "जयपुर ग्रामीण", "जैसलमेर", "जालौर", "झालावाड़", "झुंझुनू",
      "जोधपुर", "जोधपुर ग्रामीण", "करौली", "केकड़ी", "खैरथल-तिजारा", "कोटा",
      "कोटपूतली-बहरोड़", "नागौर", "नीम का थाना", "पाली", "फलौदी", "प्रतापगढ़",
      "राजसमंद", "सलूम्बर", "सांचौर", "सवाई माधोपुर", "शाहपुरा", "सीकर", "सिरोही",
      "टोंक", "उदयपुर", "अन्य शहर"
    ],
    "बिहार": [
      "अररिया", "अरवल", "औरंगाबाद", "कटिहार", "किशनगंज", "कैमूर (भभुआ)", "खगड़िया",
      "गया", "गोपालगंज", "जमुई", "जहानाबाद", "दरभंगा", "नवादा", "नालंदा", "पटना",
      "पश्चिम चंपारण (बेतिया)", "पूर्णिया", "पूर्वी चंपारण (मोतिहारी)", "बक्सर", "बाँका",
      "बेगूसराय", "भागलपुर", "भोजपुर (आरा)", "मधुबनी", "मधेपुरा", "मुंगेर",
      "मुजफ्फरपुर", "रोहतास (सासाराम)", "लखीसराय", "वैशाली (हाजीपुर)", "शिवहर",
      "शेखपुरा", "समस्तीपुर", "सहरसा", "सारण (छपरा)", "सीतामढ़ी", "सीवान", "सुपौल", "अन्य शहर"
    ],
    "उत्तराखंड": [
      "अल्मोड़ा", "उधम सिंह नगर (रुद्रपुर)", "उत्तरकाशी", "चमोली", "चम्पावत",
      "टिहरी गढ़वाल", "देहरादून", "नैनीताल", "पिथौरागढ़", "पौड़ी गढ़वाल", "बागेश्वर",
      "रुद्रप्रयाग", "हरिद्वार", "हल्द्वानी", "ऋषिकेश", "अन्य शहर"
    ],
    "हरियाणा": [
      "अंबाला", "कुरुक्षेत्र", "कैथल", "करनाल", "गुरुग्राम", "चरखी दादरी", "जींद",
      "झज्जर", "नूंह", "पलवल", "पंचकूला", "पानीपत", "फतेहाबाद", "फरीदाबाद",
      "भिवानी", "महेन्द्रगढ़", "यमुनानगर", "रेवाड़ी", "रोहतक", "सिरसा", "सोनीपत", "हिसार", "अन्य शहर"
    ],
    "महाराष्ट्र": [
      "अकोला", "अमरावती", "अहमदनगर", "उस्मानाबाद (धाराशिव)", "औरंगाबाद (छत्रपति संभाजीनगर)",
      "कोल्हापुर", "गढ़चिरौली", "गोंदिया", "चंद्रपुर", "जलगाँव", "जालना", "ठाणे",
      "धुले", "नंदुरबार", "नागपुर", "नांदेड़", "नाशिक", "परभणी", "पालघर", "पुणे",
      "बीड", "बुलढाणा", "भंडारा", "मुंबई उपनगर", "मुंबई शहर", "यवतमाल", "रत्नागिरी",
      "रायगढ़", "लातूर", "वर्धा", "वाशिम", "सांगली", "सतारा", "सिंधुदुर्ग", "सोलापुर", "हिंगोली", "अन्य शहर"
    ],
    "छत्तीसगढ़": [
      "अंबिकापुर (सरगुजा)", "कबीरधाम (कवर्धा)", "कांकेर", "कोरबा", "कोरिया", "कोंडागाँव",
      "खैरागढ़-छुईखदान-गंडई", "गरियाबंद", "गौरेला-पेंड्रा-मरवाही", "जशपुर", "जांजगीर-चांपा",
      "दंतेवाड़ा", "दुर्ग", "धमतरी", "नारायणपुर", "बलरामपुर", "बलौदाबाजार", "बस्तर (जगदलपुर)",
      "बालोद", "बिलासपुर", "बेमेतरा", "बीजापुर", "मनेंद्रगढ़-चिरमिरी-भरतपुर", "महासमुंद",
      "मुंगेली", "मोहला-मानपुर-अंबागढ़ चौकी", "रायगढ़", "रायपुर", "राजनांदगाँव",
      "सक्ती", "सारंगढ़-बिलाईगढ़", "सुकमा", "सूरजपुर", "भिलाई", "अन्य शहर"
    ],
    "झारखंड": [
      "कोडरमा", "खूंटी", "गढ़वा", "गिरिडीह", "गुमला", "गोड्डा", "चतरा", "जामताड़ा",
      "दुमका", "देवघर", "धनबाद", "पलामू", "पश्चिमी सिंहभूम (चाईबासा)", "पाकुड़",
      "पूर्वी सिंहभूम (जमशेदपुर)", "बोकारो", "राँची", "रामगढ़", "लातेहार", "लोहरदगा",
      "सरायकेला-खरसावाँ", "साहिबगंज", "सिमडेगा", "हजारीबाग", "अन्य शहर"
    ],
    "पश्चिम बंगाल": [
      "अलीपुरद्वार", "उत्तर 24 परगना", "उत्तर दिनाजपुर", "कलिम्पोंग", "कूचबिहार",
      "कोलकाता", "झाड़ग्राम", "दक्षिण 24 परगना", "दक्षिण दिनाजपुर", "दार्जिलिंग",
      "नदिया", "पश्चिम बर्धमान (आसनसोल)", "पश्चिम मेदिनीपुर", "पुरुलिया", "पूर्व बर्धमान",
      "पूर्व मेदिनीपुर", "बाँकुड़ा", "बीरभूम", "मालदा", "मुर्शिदाबाद", "सिलीगुड़ी", "हावड़ा", "हुगली", "अन्य शहर"
    ],
    "गुजरात": [
      "अमरेली", "अरावली", "अहमदाबाद", "आणंद", "कच्छ (भुज)", "खेड़ा", "गांधीनगर",
      "गिर सोमनाथ", "छोटा उदेपुर", "जामनगर", "जूनागढ़", "डांग", "तापी", "दाहोद",
      "देवभूमि द्वारका", "नर्मदा", "नवसारी", "पंचमहल", "पाटण", "पोरबंदर", "बनासकांठा",
      "बोटाद", "भरूच", "भावनगर", "महिसागर", "मेहसाणा", "मोरबी", "राजकोट", "वडोदरा",
      "वलसाड", "साबरकांठा", "सूरत", "सुरेन्द्रनगर", "अन्य शहर"
    ],
    "पंजाब": [
      "अमृतसर", "कपूरथला", "गुरदासपुर", "चंडीगढ़", "जालंधर", "तरन तारन", "पटियाला",
      "पठानकोट", "फतेहगढ़ साहिब", "फरीदकोट", "फाजिल्का", "फिरोजपुर", "बरनाला",
      "बठिंडा", "मलेरकोटला", "मानसा", "मोगा", "रूपनगर", "लुधियाना", "श्री मुक्तसर साहिब",
      "संगरूर", "एस.ए.एस. नगर (मोहाली)", "शहीद भगत सिंह नगर (नवांशहर)", "होशियारपुर", "अन्य शहर"
    ],
    "हिमाचल प्रदेश": [
      "ऊना", "काँगड़ा (धर्मशाला)", "किन्नौर", "कुल्लू", "चम्बा", "बिलासपुर", "मंडी",
      "लाहुल और स्पीति", "शिमला", "सिरमौर", "सोलन", "हमीरपुर", "अन्य शहर"
    ],
    "जम्मू और कश्मीर": [
      "अनंतनाग", "उधमपुर", "कठुआ", "किश्तवाड़", "कुलगाम", "कुपवाड़ा", "गांदरबल",
      "जम्मू", "डोडा", "पुंछ", "पुलवामा", "बडगाम", "बांदीपोरा", "बारामूला",
      "राजौरी", "रामबन", "रियासी", "श्रीनगर", "शोपियाँ", "सांबा", "अन्य शहर"
    ],
    "लद्दाख": ["कारगिल", "लेह", "अन्य शहर"],
    "ओडिशा": [
      "अंगुल", "कटक", "कंधमाल", "कालाहांडी", "क्योंझर", "केन्द्रापाड़ा", "कोरापुट",
      "खुर्दा (भुवनेश्वर)", "गंजाम", "गजपति", "जगतसिंहपुर", "जाजपुर", "झारसुगुड़ा",
      "ढेंकनाल", "देवगढ़", "नबरंगपुर", "नयागढ़", "नुआपाड़ा", "पुरी", "बरगढ़",
      "बलांगीर", "बालासोर", "बौध", "भद्रक", "मयूरभंज", "मलकानगिरी", "रायगड़ा",
      "संबलपुर", "सुंदरगढ़ (राउरकेला)", "सुवर्णपुर", "अन्य शहर"
    ],
    "असम": [
      "उदलगुरी", "कछार (सिलचर)", "करीमगंज", "कामरूप", "कामरूप महानगर (गुवाहाटी)",
      "कार्बी आंगलोंग", "कोकराझार", "गोलाघाट", "गोवालपारा", "चराइदेव", "चिरांग",
      "जोरहाट", "डिब्रूगढ़", "डिमा हसाओ", "तिनसुकिया", "दक्षिण सलमारा", "दरंग",
      "धेमाजी", "धुबरी", "नगांव", "नलबाड़ी", "बक्सा", "बरपेटा", "बोंगाईगांव",
      "माजुली", "मोरीगांव", "लखीमपुर", "विश्वनाथ", "शिवसागर", "सोनितपुर (तेजपुर)",
      "हैलाकांडी", "होझाई", "अन्य शहर"
    ],
    "कर्नाटक": [
      "उडुपी", "उत्तर कन्नड़", "कलबुर्गी (गुलबर्गा)", "कोडगु", "कोप्पल", "कोलार",
      "गदग", "चामराजनगर", "चिक्कबल्लापुर", "चिक्कमगलुरु", "चित्रदुर्ग", "तुमकुरु",
      "दक्षिण कन्नड़ (मंगलुरु)", "दावणगेरे", "धारवाड़ (हुबली)", "बल्लारी", "बागलकोट",
      "बीदर", "बेंगलुरु ग्रामीण", "बेंगलुरु शहरी", "बेलगावी", "मंड्या", "मैसूरु",
      "यादगीर", "रायचूर", "रामनगर", "विजयपुरा", "विजयनगर", "शिवमोग्गा", "हासन", "हावेरी", "अन्य शहर"
    ],
    "तमिलनाडु": [
      "अरियलूर", "इरोड", "कन्याकुमारी", "करूर", "कल्लाकुरिची", "कांचीपुरम", "कृष्णागिरि",
      "कोयंबटूर", "कुड्डालोर", "चेन्नई", "चेंगलपट्टू", "तंजावुर", "तिरुचिरापल्ली",
      "तिरुनेलवेली", "तिरुप्पत्तूर", "तिरुप्पुर", "तिरुवन्नामलाई", "तिरुवल्लुर", "तिरुवारूर",
      "तूतुकुडी", "तेनकासी", "थेनी", "धर्मपुरी", "डिंडीगुल", "नागपट्टिनम", "नामक्कल",
      "नीलगिरि (ऊटी)", "पुदुक्कोट्टई", "पेरम्बलूर", "मदुरै", "मयिलादुथुराई", "रानीपेट",
      "रामनाथपुरम", "विरुधुनगर", "विलुप्पुरम", "वेल्लोर", "शिवगंगा", "सेलम", "अन्य शहर"
    ],
    "केरल": [
      "अलप्पुझा", "इदुक्की", "एर्नाकुलम (कोच्चि)", "कन्नूर", "कासरगोड", "कोट्टायम",
      "कोझिकोड", "कोल्लम", "तिरुवनंतपुरम", "त्रिशूर", "पथनमथिट्टा", "पलक्कड़",
      "मलप्पुरम", "वायनाड", "अन्य शहर"
    ],
    "तेलंगाना": [
      "अदिलाबाद", "करीमनगर", "कामाारेड्डी", "खम्मम", "जोगुलाम्बा गडवाल", "नलगोंडा",
      "निज़ामाबाद", "निर्मल", "पेद्दापल्ली", "भद्राद्री कोठागुडेम", "महबूबनगर", "मेडक",
      "मेडचल-मलकाजगिरि", "रंगारेड्डी", "वारंगल", "संगारेड्डी", "सिद्दीपेट", "सूर्यापेट", "हैदराबाद", "अन्य शहर"
    ],
    "आंध्र प्रदेश": [
      "अनंतपुर", "अल्लूरी सीताराम राजू", "अनाकापल्ली", "एलुरु", "कडप्पा", "काकीनाडा",
      "कृष्णा", "कुरनूल", "गुंटूर", "चित्तूर", "तिरुपति", "नंद्याल", "नेल्लोर",
      "प्रकासम", "बापटला", "विजयनगरम", "विशाखापत्तनम", "श्रीकाकुलम", "अन्य शहर"
    ],
    "गोवा": ["उत्तरी गोवा (पणजी)", "दक्षिणी गोवा (मडगाँव)", "अन्य शहर"],
    "त्रिपुरा": ["अगरतला (पश्चिम त्रिपुरा)", "उनाकोटी", "उत्तर त्रिपुरा", "गोमती", "दक्षिण त्रिपुरा", "धलाई", "अन्य शहर"],
    "मेघालय": ["ईस्ट खासी हिल्स (शिलांग)", "वेस्ट गारो हिल्स (तुरा)", "री-भोई", "अन्य शहर"],
    "मणिपुर": ["इंफाल पूर्व", "इंफाल पश्चिम", "चूड़ाचांदपुर", "थौबल", "बिष्णुपुर", "सेनापति", "अन्य शहर"],
    "नागालैंड": ["कोहिमा", "दीमापुर", "मोकोकचुंग", "मोन", "अन्य शहर"],
    "मिज़ोरम": ["आइज़ोल", "चम्फाई", "लुंगलेई", "अन्य शहर"],
    "अरुणाचल प्रदेश": ["ईटानगर (पापुम पारे)", "तवांग", "पश्चिम कामेंग", "लोहित", "अन्य शहर"],
    "सिक्किम": ["गंगटोक", "ग्यालशिंग", "नामची", "मंगन", "अन्य शहर"],
    "केंद्र शासित प्रदेश (अन्य)": ["अंडमान व निकोबार (पोर्ट ब्लेयर)", "चंडीगढ़", "दादरा व नगर हवेली और दमन व दीव", "पुदुचेरी", "लक्षद्वीप", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "नेपाल": {
    "बागमती": ["काठमांडू", "ललितपुर", "भक्तपुर", "चितवन", "मकवानपुर", "अन्य शहर"],
    "लुम्बिनी": ["बुटवल", "भैरहवा (सिद्धार्थनगर)", "नेपालगंज", "दांग", "कपिलवस्तु", "अन्य शहर"],
    "मधेश": ["जनकपुर", "बीरगंज", "राजबिराज", "गौर", "कलैया", "अन्य शहर"],
    "कोशी": ["विराटनगर", "धरान", "इटहरी", "झापा", "अन्य शहर"],
    "गण्डकी": ["पोखरा", "गोरखा", "तनहुँ", "अन्य शहर"],
    "कर्णाली": ["सुर्खेत", "जुम्ला", "अन्य शहर"],
    "सुदूरपश्चिम": ["धनगढ़ी", "महेन्द्रनगर", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "संयुक्त राज्य अमेरिका (USA)": {
    "कैलिफ़ोर्निया": ["सैन फ्रांसिस्को", "लॉस एंजिल्स", "सैन होज़े", "सैन डिएगो", "अन्य शहर"],
    "टेक्सास": ["ह्यूस्टन", "डलास", "ऑस्टिन", "सैन एंटोनियो", "अन्य शहर"],
    "न्यूयॉर्क": ["न्यूयॉर्क सिटी", "बफ़ेलो", "अल्बानी", "अन्य शहर"],
    "न्यू जर्सी": ["जर्सी सिटी", "एडिसन", "नेवार्क", "अन्य शहर"],
    "इलिनॉय": ["शिकागो", "नेपरविले", "अन्य शहर"],
    "फ़्लोरिडा": ["मियामी", "ऑरलैंडो", "टैम्पा", "अन्य शहर"],
    "वाशिंगटन": ["सिएटल", "बेलेव्यू", "अन्य शहर"],
    "मैसाचुसेट्स": ["बोस्टन", "कैम्ब्रिज", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "यूनाइटेड किंगडम (UK)": {
    "इंग्लैंड": ["लंदन", "बर्मिंघम", "मैनचेस्टर", "लीड्स", "लीसेस्टर", "अन्य शहर"],
    "स्कॉटलैंड": ["एडिनबर्ग", "ग्लासगो", "अन्य शहर"],
    "वेल्स": ["कार्डिफ़", "अन्य शहर"],
    "उत्तरी आयरलैंड": ["बेलफ़ास्ट", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "कनाडा": {
    "ओंटारियो": ["टोरंटो", "ओटावा", "ब्रैम्पटन", "मिसिसॉगा", "अन्य शहर"],
    "ब्रिटिश कोलंबिया": ["वैंकूवर", "सरे", "अन्य शहर"],
    "अल्बर्टा": ["कैलगरी", "एडमोंटन", "अन्य शहर"],
    "क्यूबेक": ["मॉन्ट्रियल", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "ऑस्ट्रेलिया": {
    "न्यू साउथ वेल्स": ["सिडनी", "न्यूकैसल", "अन्य शहर"],
    "विक्टोरिया": ["मेलबर्न", "अन्य शहर"],
    "क्वींसलैंड": ["ब्रिस्बेन", "गोल्ड कोस्ट", "अन्य शहर"],
    "पश्चिमी ऑस्ट्रेलिया": ["पर्थ", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "संयुक्त अरब अमीरात (UAE)": {
    "दुबई": ["दुबई", "अन्य शहर"],
    "अबू धाबी": ["अबू धाबी", "अल ऐन", "अन्य शहर"],
    "शारजाह": ["शारजाह", "अन्य शहर"],
    "अजमान": ["अजमान", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "सिंगापुर": {
    "सिंगापुर": ["सिंगापुर", "अन्य शहर"]
  },
  "मॉरीशस": {
    "पोर्ट लुइस": ["पोर्ट लुइस", "अन्य शहर"],
    "प्लायन्स विल्हेम्स": ["क्योरपाइप", "क्वात्रे बोर्नेस", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "फ़िजी": {
    "मध्य प्रभाग": ["सुवा", "अन्य शहर"],
    "पश्चिमी प्रभाग": ["नांदी", "लौटोका", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "सूरीनाम": {
    "पारामारिबो": ["पारामारिबो", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "जापान": {
    "टोक्यो": ["टोक्यो", "अन्य शहर"],
    "ओसाका": ["ओसाका", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "जर्मनी": {
    "बर्लिन": ["बर्लिन", "अन्य शहर"],
    "बवेरिया": ["म्यूनिख", "अन्य शहर"],
    "हेस्से": ["फ्रैंकफर्ट", "अन्य शहर"],
    "अन्य प्रदेश": ["अन्य शहर"]
  },
  "अन्य देश": {
    "अन्य प्रदेश": ["अन्य शहर"]
  }
};

var CITY_OPTIONS = [
  "लखनऊ, उत्तर प्रदेश", "मनकापुर, गोण्डा", "आज़मगढ़, उत्तर प्रदेश", "रायबरेली, उत्तर प्रदेश",
  "बिजनौर, उत्तर प्रदेश", "संभल, उत्तर प्रदेश", "प्रयागराज, उत्तर प्रदेश", "वाराणसी, उत्तर प्रदेश",
  "अयोध्या, उत्तर प्रदेश", "कानपुर, उत्तर प्रदेश", "गोरखपुर, उत्तर प्रदेश", "नई दिल्ली",
  "जयपुर, राजस्थान", "भोपाल, मध्य प्रदेश", "पटना, बिहार", "अन्य शहर"
];

function parseLocationParts(rawStr, fallbackCountry, fallbackState, fallbackCity) {
  var ctry = fallbackCountry || "भारत";
  var st = fallbackState || "उत्तर प्रदेश";
  var ct = fallbackCity || "लखनऊ";
  var customCt = "";
  var s = String(rawStr || "").trim();
  if (!s) return { country: ctry, state: st, city: ct, customCity: "" };
  var parts = s.split(",").map(function(x) { return x.trim(); }).filter(Boolean);
  if (parts.length >= 3) {
    ct = parts[0];
    st = parts[1];
    ctry = parts[2];
  } else if (parts.length === 2) {
    ct = parts[0];
    st = parts[1];
    ctry = "भारत";
  } else {
    ct = parts[0];
  }
  if (!LOCATION_TREE[ctry]) { ctry = "अन्य देश"; }
  var statesMap = LOCATION_TREE[ctry] || {};
  if (!statesMap[st]) {
    var foundSt = Object.keys(statesMap).find(function(k) { return (statesMap[k] || []).indexOf(ct) !== -1; });
    st = foundSt || Object.keys(statesMap)[0] || "अन्य प्रदेश";
  }
  var citiesArr = statesMap[st] || ["अन्य शहर"];
  if (citiesArr.indexOf(ct) === -1) {
    customCt = ct;
    ct = "अन्य शहर";
  }
  return { country: ctry, state: st, city: ct, customCity: customCt };
}

function buildLocationCascadeHTML(prefix, labelTitle, rawVal, explicitObj) {
  var parsed = (explicitObj && explicitObj.country)
    ? { country: explicitObj.country || "भारत", state: explicitObj.state || "उत्तर प्रदेश", city: explicitObj.city || "लखनऊ", customCity: explicitObj.customCity || "" }
    : parseLocationParts(rawVal, "भारत", "उत्तर प्रदेश", prefix.indexOf("birth") !== -1 ? "" : "लखनऊ");
  if (!rawVal && (!explicitObj || !explicitObj.city) && prefix.indexOf("birth") !== -1) { parsed.city = ""; }
  var countries = Object.keys(LOCATION_TREE);
  var statesList = Object.keys(LOCATION_TREE[parsed.country] || LOCATION_TREE["भारत"]);
  var activeState = statesList.indexOf(parsed.state) !== -1 ? parsed.state : statesList[0];
  var citiesList = (LOCATION_TREE[parsed.country] && LOCATION_TREE[parsed.country][activeState]) || ["अन्य शहर"];
  return "<div class=\"field\" style=\"background:var(--bg); border:1px solid var(--border); border-radius:12px; padding:10px;\">" +
    "<label style=\"margin-bottom:7px;\">" + esc(labelTitle) + "</label>" +
    "<div style=\"display:grid; grid-template-columns:repeat(3, 1fr); gap:7px;\">" +
      "<div><span style=\"font-size:11px; color:var(--text-muted); display:block; margin-bottom:3px;\">देश</span>" +
        "<select id=\"" + prefix + "-country\" onchange=\"onLocationCountrySync('" + prefix + "')\">" +
          countries.map(function(c) { return "<option value=\"" + esc(c) + "\" " + (parsed.country === c ? "selected" : "") + ">" + esc(c) + "</option>"; }).join("") +
        "</select></div>" +
      "<div><span style=\"font-size:11px; color:var(--text-muted); display:block; margin-bottom:3px;\">प्रदेश / राज्य</span>" +
        "<select id=\"" + prefix + "-state\" onchange=\"onLocationStateSync('" + prefix + "')\">" +
          statesList.map(function(st) { return "<option value=\"" + esc(st) + "\" " + (activeState === st ? "selected" : "") + ">" + esc(st) + "</option>"; }).join("") +
        "</select></div>" +
      "<div><span style=\"font-size:11px; color:var(--text-muted); display:block; margin-bottom:3px;\">शहर / जनपद</span>" +
        "<select id=\"" + prefix + "-city\" onchange=\"onLocationCitySync('" + prefix + "')\">" +
          "<option value=\"\">— चुनें —</option>" +
          citiesList.map(function(ct) { return "<option value=\"" + esc(ct) + "\" " + (parsed.city === ct ? "selected" : "") + ">" + esc(ct) + "</option>"; }).join("") +
        "</select></div>" +
    "</div>" +
    "<input id=\"" + prefix + "-custom\" value=\"" + esc(parsed.customCity) + "\" placeholder=\"शहर का नाम लिखें (यदि 'अन्य शहर' चुना है)\" style=\"margin-top:7px; display:" + (parsed.city === "अन्य शहर" ? "block" : "none") + ";\" />" +
  "</div>";
}

function onLocationCountrySync(prefix) {
  var cEl = document.getElementById(prefix + "-country");
  var sEl = document.getElementById(prefix + "-state");
  var ctEl = document.getElementById(prefix + "-city");
  if (!cEl || !sEl || !ctEl) return;
  var ctry = cEl.value || "भारत";
  var states = Object.keys(LOCATION_TREE[ctry] || { "अन्य प्रदेश": ["अन्य शहर"] });
  sEl.innerHTML = states.map(function(st) { return "<option value=\"" + esc(st) + "\">" + esc(st) + "</option>"; }).join("");
  onLocationStateSync(prefix);
}

function onLocationStateSync(prefix) {
  var cEl = document.getElementById(prefix + "-country");
  var sEl = document.getElementById(prefix + "-state");
  var ctEl = document.getElementById(prefix + "-city");
  if (!cEl || !sEl || !ctEl) return;
  var ctry = cEl.value || "भारत";
  var st = sEl.value || "";
  var cities = (LOCATION_TREE[ctry] && LOCATION_TREE[ctry][st]) || ["अन्य शहर"];
  ctEl.innerHTML = cities.map(function(ct, idxC) { return "<option value=\"" + esc(ct) + "\"" + (idxC === 0 ? " selected" : "") + ">" + esc(ct) + "</option>"; }).join("");
  onLocationCitySync(prefix);
}

function onLocationCitySync(prefix) {
  var ctEl = document.getElementById(prefix + "-city");
  var custEl = document.getElementById(prefix + "-custom");
  if (!ctEl || !custEl) return;
  custEl.style.display = (ctEl.value === "अन्य शहर") ? "block" : "none";
}

function readLocationCascadeValue(prefix) {
  var cEl = document.getElementById(prefix + "-country");
  var sEl = document.getElementById(prefix + "-state");
  var ctEl = document.getElementById(prefix + "-city");
  var custEl = document.getElementById(prefix + "-custom");
  if (!cEl || !sEl || !ctEl) return { formatted: "", obj: null };
  var ctry = (cEl.value || "").trim();
  var st = (sEl.value || "").trim();
  var ct = (ctEl.value || "").trim();
  var cust = (custEl ? custEl.value : "").trim();
  if (!ct) return { formatted: "", obj: { country: ctry, state: st, city: "", customCity: "" } };
  var finalCity = (ct === "अन्य शहर" && cust) ? cust : ct;
  var parts = [finalCity];
  if (st && st !== "अन्य प्रदेश") parts.push(st);
  if (ctry && ctry !== "भारत" && ctry !== "अन्य देश") parts.push(ctry);
  return { formatted: parts.join(", "), obj: { country: ctry, state: st, city: ct, customCity: cust } };
}

function buildMultiGenreSelectorHTML(prefix, currentGenresStr) {
  var allG = getAllGenres();
  var selectedArr = String(currentGenresStr || "").split(/[,،、|]/).map(function(x) { return x.trim(); }).filter(Boolean);
  var extraCustom = selectedArr.filter(function(g) { return allG.indexOf(g) === -1; }).join(", ");
  return "<div class=\"field\">" +
    "<label>मुख्य विधाएँ (एक से अधिक विधा चुन सकते हैं)</label>" +
    "<div style=\"display:flex; flex-wrap:wrap; gap:7px; margin-top:4px;\">" +
      allG.map(function(g) {
        var checked = selectedArr.indexOf(g) !== -1;
        return "<label style=\"display:inline-flex; align-items:center; gap:5px; padding:5px 11px; border-radius:999px; border:1.5px solid var(--gold); background:" + (checked ? "var(--gold-soft)" : "var(--bg)") + "; color:var(--text); font-size:12.5px; font-weight:600; cursor:pointer; margin:0;\">" +
          "<input type=\"checkbox\" class=\"" + prefix + "-genre-cb\" value=\"" + esc(g) + "\" " + (checked ? "checked" : "") + " style=\"width:auto; margin:0;\" />" +
          "<span>" + esc(g) + "</span>" +
        "</label>";
      }).join("") +
    "</div>" +
    "<input id=\"" + prefix + "-genre-extra\" value=\"" + esc(extraCustom) + "\" placeholder=\"अन्य विधा जोड़ें (अल्पविराम से अलग करें, जैसे: मुक्तछंद, हाइकु)\" style=\"margin-top:7px;\" />" +
  "</div>";
}

function readMultiGenreSelectorValue(prefix) {
  var list = [];
  document.querySelectorAll("." + prefix + "-genre-cb:checked").forEach(function(cb) {
    var v = (cb.value || "").trim();
    if (v && list.indexOf(v) === -1) list.push(v);
  });
  var extraEl = document.getElementById(prefix + "-genre-extra");
  if (extraEl && extraEl.value.trim()) {
    extraEl.value.split(/[,،、|]/).map(function(x) { return x.trim(); }).filter(Boolean).forEach(function(v) {
      if (list.indexOf(v) === -1) list.push(v);
    });
  }
  return list.join(", ");
}


function kcNormPoetMatchStr(s) {
  var out = String(s || "");
  try { if (out.normalize) out = out.normalize("NFC"); } catch (e) {}
  return out
    .replace(/[\u200B-\u200F\uFEFF\uFE0F]/g, "")
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, " ")
    .replace(/[\u2600-\u27BF]/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/(?:^|\s)(?:डॉ\.?|डॉ०|डा\.?|प्रो\.?|पं\.?|पंडित|श्री|श्रीमती|सुश्री|आचार्य|कवि|कवयित्री|स्व\.?)(?=\s|$)/gi, " ")
    .replace(/[‘’'"“”.,।॥,:;|\/\\\-–—_~*]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function kcGetPoemsForAuthor(poetObjOrName, adminObj) {
  var list = (window.state && Array.isArray(state.poems)) ? state.poems : [];
  if (!list.length) return [];
  var pObj = (poetObjOrName && typeof poetObjOrName === "object") ? poetObjOrName : null;
  var aObj = (adminObj && typeof adminObj === "object") ? adminObj : null;
  var rawName = pObj ? (pObj.name || "") : String(poetObjOrName || "");
  if (!pObj && rawName && typeof getAllPoetObjects === "function") {
    pObj = getAllPoetObjects().find(function(x) { return x && x.name === rawName; }) || null;
  }
  var emails = [];
  var addEm = function(e) {
    var ne = String(e || "").toLowerCase().trim();
    if (ne && emails.indexOf(ne) === -1) emails.push(ne);
  };
  if (pObj) {
    addEm(pObj.ownerEmail); addEm(pObj.email);
    if (Array.isArray(pObj.linkedEmails)) pObj.linkedEmails.forEach(addEm);
  }
  if (aObj) {
    addEm(aObj.ownerEmail); addEm(aObj.email);
    if (Array.isArray(aObj.linkedEmails)) aObj.linkedEmails.forEach(addEm);
  }
  var names = [];
  var addNm = function(n) {
    var nn = kcNormPoetMatchStr(n);
    if (nn && names.indexOf(nn) === -1) names.push(nn);
  };
  addNm(rawName);
  if (pObj && pObj.name) addNm(pObj.name);
  if (aObj && aObj.name) addNm(aObj.name);

  var seenIds = {};
  return list.filter(function(p) {
    if (!p) return false;
    var pid = String(p.id || (p.title + "|" + p.poet));
    if (seenIds[pid]) return false;
    var pe = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
    var hit = false;
    if (pe && emails.length && emails.indexOf(pe) !== -1) {
      hit = true;
    } else {
      var pn = kcNormPoetMatchStr(p.poet);
      var nameMatched = !!(pn && names.indexOf(pn) !== -1);
      // Also match pen-name/takhallus variations (e.g. "धीरज श्रीवास्तव" <-> "धीरज श्रीवास्तव ❤️ धैर्य ❤️", "राहुल द्विवेदी" <-> "राहुल द्विवेदी 'स्मित'")!
      if (!nameMatched && pn) {
        for (var ni = 0; ni < names.length; ni++) {
          var nm = names[ni];
          if (!nm) continue;
          var nmWords = nm.split(" ").filter(Boolean);
          var pnWords = pn.split(" ").filter(Boolean);
          if (nmWords.length >= 2 && pn.indexOf(nm + " ") === 0) { nameMatched = true; break; }
          if (pnWords.length >= 2 && nm.indexOf(pn + " ") === 0) { nameMatched = true; break; }
        }
      }
      if (nameMatched) {
        var belongsToSameNamedOtherPoet = false;
        if (pe && emails.length && emails.indexOf(pe) === -1 && window.state && Array.isArray(state.poets)) {
          belongsToSameNamedOtherPoet = state.poets.some(function(op) {
            if (!op || (pObj && op.id && pObj.id && op.id === pObj.id)) return false;
            var opEm = String(op.ownerEmail || op.email || "").toLowerCase().trim();
            return opEm && opEm === pe && kcNormPoetMatchStr(op.name) === pn;
          });
        }
        if (!belongsToSameNamedOtherPoet) hit = true;
      }
    }
    if (hit) seenIds[pid] = true;
    return hit;
  });
}
window.kcNormPoetMatchStr = kcNormPoetMatchStr;
window.kcGetPoemsForAuthor = kcGetPoemsForAuthor;

function linkUserToExistingPoetProfile(selectElId) {
  var em = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
  if (!em) { showToast("कृपया पहले लॉगिन करें"); return; }
  var isAdm = (typeof window.isVerifiedAdminEmail === "function")
    ? window.isVerifiedAdminEmail(em)
    : !!(state.settings && state.settings.adminEmail && em === String(state.settings.adminEmail).toLowerCase().trim());
  if (!isAdm) {
    showToast("🔒 सुरक्षा हेतु पुरानी प्रोफ़ाइल लिंक करने का अधिकार केवल एडमिन मण्डल के पास है। नया खाता बनाएँ या एडमिन को संदेश भेजें।");
    return;
  }
  var sel = document.getElementById(selectElId);
  var poetId = sel ? sel.value : "";
  if (!poetId) { showToast("कृपया सूची से प्रोफ़ाइल चुनें"); return; }
  var pt = state.poets.find(function(x) { return x.id === poetId; });
  if (!pt) { showToast("प्रोफ़ाइल नहीं मिली"); return; }
  if (pt.ownerEmail && pt.ownerEmail.toLowerCase().trim() !== em) {
    showToast("यह प्रोफ़ाइल पहले से किसी अन्य ईमेल से जुड़ी हुई है");
    return;
  }
  pt.ownerEmail = em;
  cloudSaveDoc("poets", pt.id, pt).then(function() {
    renderAll();
    var sm = document.getElementById("submit-modal");
    if (sm && sm.classList.contains("open")) renderSubmitModal();
    showToast("प्रोफ़ाइल (“" + pt.name + "”) एडमिन द्वारा लिंक हो गई ✓");
  });
}

var MSG_SUBJECT_OPTIONS = [
  "रचना प्रकाशन संबंधी",
  "मासिक काव्य गोष्ठी / कार्यशाला सहभागिता",
  "प्रोफ़ाइल / प्रमाण-पत्र अपडेट",
  "पुस्तक लाइब्रेरी में पीडीएफ जोड़ने हेतु",
  "तकनीकी सहायता / सुझाव"
];

var EBOOK_CATEGORY_OPTIONS = [
  "साझा काव्य संकलन", "गीत संग्रह", "ग़ज़ल संग्रह", "दोहा व छंद", "बाल साहित्य", "कहानी / निबंध", "शोध व समीक्षा"
];

var DEFAULT_SETTINGS = {
  appName: "काव्य चौपाल",
  tagline: "शब्द जहाँ संवाद बनें, और भाव जहाँ उत्सव…",
  logo: "./icon-512.png",
  aboutText: "काव्य चौपाल हिंदी साहित्य, छंद, गीत, ग़ज़ल और संवेदनशील अभिव्यक्ति को समर्पित एक सशक्त डिजिटल साहित्यिक मंच है।\n\nहमारा उद्देश्य नवांकुर एवं वरिष्ठ रचनाकारों को एक गरिमामय मंच प्रदान करना, साप्ताहिक काव्य कार्यशालाओं, मासिक काव्य गोष्ठियों, स्वरचित काव्यपाठ प्रतियोगिताओं और सजीव कवि सम्मेलनों के माध्यम से हिंदी कविता की परंपरा को जन-जन तक पहुँचाना है।",
  appShareUrl: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open",
  adminPin: "1234",
  adminEmail: "",
  sfuEnabled: false,
  sfuProvider: "auto-sfu-mesh",
  sfuEndpoint: "",
  sfuTokenEndpoint: "",
  sfuApiKey: "",
  customTurnUrl: "",
  customTurnUsername: "",
  customTurnCredential: "",
  forceTurnRelay: false,
  fcmVapidKey: "",
  pushWebhookUrl: "",
  featuredPoemId: "poem_rahul_1",
  genres: ["कविता", "गीत", "नवगीत", "ग़ज़ल", "दोहा", "मुक्तक", "छंद", "कुण्डलिया", "सवैया", "चौपाई", "सोरठा", "रोला", "हरिगीतिका", "शायरी", "हाइकू", "माहिया", "त्रिवेणी", "भजन / स्तुति", "गद्यकाव्य", "बाल साहित्य", "कहानी", "लघुकथा", "लेख / निबंध", "संस्मरण", "यात्रा वृत्तांत", "जीवनी", "समीक्षा", "व्यंग्य", "एकांकी / नाटक"],
  socials: {
    facebook: "https://www.facebook.com/KavyaChaupal",
    youtube: "https://youtube.com/@kavyachaupal",
    instagram: "https://www.instagram.com/kavyachaupal",
    x: "https://x.com/KavyaChaupal",
    whatsappCommunity: "https://chat.whatsapp.com/CXAkhyOu74eHgHG0ucQict",
    whatsappChannel: "https://whatsapp.com/channel/0029VaAnCTEAu3aZ1W1us02H"
  }
};

var DEFAULT_POETS = [
  {
    id: "poet_rahul",
    name: "राहुल द्विवेदी 'स्मित'",
    ownerEmail: "",
    mobile: "",
    birth: "11 जनवरी 1987",
    city: "लखनऊ, उत्तर प्रदेश",
    education: "",
    occupation: "कवि एवं संस्थापक — काव्य चौपाल",
    mainGenres: "गीत, दोहा, छंद, नवगीत",
    publications: "विभिन्न साझा काव्य संकलनों में रचनाएँ प्रकाशित",
    awards: "साहित्यिक मंचों द्वारा विविध सम्मान",
    special: "डिजिटल माध्यम से हिंदी कविता, छंद कार्यशालाओं एवं नवांकुर रचनाकारों के प्रोत्साहन हेतु निरंतर सक्रिय।",
    quote: "साँझ की मैं देहरी पर प्राण देकर जा रहा था,\nरात्रि के सूने प्रहर में प्राण लेकर आ गये तुम।।",
    socialLink: "https://www.facebook.com/KavyaChaupal",
    photo: "",
    bio: ""
  },
  {
    id: "poet_dheeraj",
    name: "धीरज श्रीवास्तव",
    ownerEmail: "",
    mobile: "",
    birth: "",
    city: "मनकापुर, गोण्डा",
    education: "",
    occupation: "वरिष्ठ गीतकार एवं छंद मार्गदर्शक",
    mainGenres: "गीत, छंद, ग़ज़ल",
    publications: "",
    awards: "",
    special: "काव्य चौपाल की साप्ताहिक छंद कार्यशालाओं के वरिष्ठ मार्गदर्शक एवं संचालक।",
    quote: "",
    socialLink: "",
    photo: "",
    bio: "इनकी रचनाओं में लोकसंवेदना, जीवन-दर्शन और शास्त्रीय लय का अद्भुत संगम मिलता है।"
  },
  {
    id: "poet_sunita",
    name: "डॉ० सुनीता आजमगढ़ी",
    ownerEmail: "",
    mobile: "",
    birth: "",
    city: "आजमगढ़, उत्तर प्रदेश",
    education: "पीएच.डी.",
    occupation: "कवयित्री एवं संयोजिका (मासिक काव्य गोष्ठी)",
    mainGenres: "कविता, गीत, मुक्तक",
    publications: "",
    awards: "",
    special: "काव्य चौपाल की मासिक काव्य गोष्ठियों एवं सजीव कवि सम्मेलनों के संयोजन में अग्रणी भूमिका।",
    quote: "",
    socialLink: "",
    photo: "",
    bio: ""
  }
];

var DEFAULT_ADMINS = [
  { id: "admin_rahul", name: "राहुल द्विवेदी 'स्मित'", designation: "संस्थापक एवं मुख्य संयोजक", city: "लखनऊ, उत्तर प्रदेश", role: "मंच परिकल्पना, सजीव प्रसारण, डिजिटल रणनीति एवं आयोजन समन्वय", photo: "", bio: "काव्य चौपाल के संस्थापक एवं सूत्रधार। साहित्य और आधुनिक डिजिटल माध्यमों के समन्वय से हिंदी कविता को जन-जन तक पहुँचाने का संकल्प।", order: 1 },
  { id: "admin_dheeraj", name: "धीरज श्रीवास्तव", designation: "वरिष्ठ मार्गदर्शक एवं संचालक", city: "मनकापुर, गोण्डा", role: "चौपाल कार्यशाला मार्गदर्शन, अध्यक्षता एवं विशेष काव्य प्रस्तुति", photo: "", bio: "काव्य चौपाल की साहित्यिक गुणवत्ता, छंद प्रशिक्षण और गोष्ठियों के सफल संचालन में अग्रणी भूमिका निभाने वाले वरिष्ठ रचनाकार।", order: 2 },
  { id: "admin_sunita", name: "डॉ० सुनीता आजमगढ़ी", designation: "संयोजिका (मासिक काव्य गोष्ठी)", city: "आजमगढ़, उत्तर प्रदेश", role: "मासिक काव्य गोष्ठी एवं सजीव कवि सम्मेलन संयोजन", photo: "", bio: "काव्य चौपाल के नियमित साहित्यिक आयोजनों एवं कवि सम्मेलनों के समन्वय और संवर्धन में समर्पित साहित्यकार।", order: 3 }
];

var DEFAULT_POEMS = [
  { id: "poem_rahul_1", title: "प्राण लेकर आ गये तुम", poet: "राहुल द्विवेदी 'स्मित'", genre: "गीत", mood: "प्रेम व श्रृंगार", bhavImage: "", createdAt: 1732500003000, content: "साँझ की मैं देहरी पर प्राण देकर जा रहा था\nरात्रि के सूने प्रहर में प्राण लेकर आ गये तुम ।." },
  { id: "poem_rahul_2", title: "दीप बन कर जल चलो", poet: "राहुल द्विवेदी 'स्मित'", genre: "दोहा", mood: "प्रेरणा व दर्शन", bhavImage: "", createdAt: 1732500002000, content: "तिमिर घना है पथ कठिन, फिर भी रख विश्वास।\nएक अकेला दीप भी, कर देता उजियास।." },
  { id: "poem_dheeraj_1", title: "समय की पगडंडी", poet: "धीरज श्रीवास्तव", genre: "गीत", mood: "प्रेरणा व दर्शन", bhavImage: "", createdAt: 1732500001000, content: "धूप-छाँव के इस आँगन में, गीत नया इक गाना है,\nहर उलझन के पार क्षितिज पर, सूरज नया उगाना है." }
];

var DEFAULT_EVENTS = [
  { id: "evt_1", title: "काव्य चौपाल — मासिक सजीव काव्य गोष्ठी", date: "आगामी रविवार", time: "सायं 7:00 बजे", platform: "काव्य चौपाल फ़ेसबुक एवं यूट्यूब लाइव", host: "संयोजन: काव्य चौपाल प्रबन्धकीय मण्डल", status: "आगामी", description: "देश के विभिन्न अंचलों से आमंत्रित रचनाकारों की स्वरचित काव्य प्रस्तुतियों के साथ साहित्यिक संध्या।", link: "https://youtube.com/@kavyachaupal", poster: "", createdAt: 1732500002000 },
  { id: "evt_2", title: "चौपाल कार्यशाला — साप्ताहिक छंद अभ्यास सत्र", date: "प्रत्येक सप्ताह", time: "रात्रि 8:00 बजे", platform: "काव्य चौपाल WhatsApp कम्युनिटी", host: "संचालन: कार्यशाला प्रकोष्ठ", status: "आगामी", description: "नवांकुर एवं स्थापित कवियों के लिए शास्त्रीय छंद विधान, मात्रा गणना और भाव सौंदर्य पर विशेष अभ्यास सत्र।", link: "https://chat.whatsapp.com/CXAkhyOu74eHgHG0ucQict", poster: "", createdAt: 1732500001000 }
];

var DEFAULT_VIDEOS = [
  { id: "vid_1", title: "काव्य चौपाल — विशेष सजीव प्रसारण एवं काव्य पाठ", url: "https://youtube.com/@kavyachaupal", category: "सजीव प्रसारण", date: "काव्य चौपाल यूट्यूब", isLive: false, description: "काव्य चौपाल के आधिकारिक यूट्यूब चैनल पर सभी सजीव कवि सम्मेलन, गोष्ठियाँ और प्रतियोगिता प्रसारण देखें।", createdAt: 1732500001000 }
];

var DEFAULT_COMPETITION = {
  title: "काव्य चौपाल — स्वरचित काव्यपाठ प्रतियोगिता",
  edition: "नवीन संस्करण",
  status: "पंजीकरण खुला है",
  fee: "₹101",
  prize1: "₹1,000",
  prize2: "₹500",
  prize3: "₹300",
  timeLimit: "3 मिनट (स्वरचित रचना)",
  registerLink: "https://chat.whatsapp.com/CXAkhyOu74eHgHG0ucQict",
  rules: "• रचना पूर्णतः स्वरचित एवं मौलिक होनी चाहिए।\n• काव्य पाठ की अधिकतम समय-सीमा 3 मिनट निर्धारित है।\n• प्रत्येक प्रतिभागी को डिजिटल सहभागिता प्रमाण-पत्र एवं विजेताओं को सम्मान राशि व 'चौपाल गौरव' प्रमाण-पत्र प्रदान किया जाएगा।"
};

var DEFAULT_EBOOKS = [
  { id: "eb_1", title: "काव्य चौपाल — साझा काव्य संकलन", author: "संपादन: काव्य चौपाल साहित्य परिवार", category: "साझा काव्य संकलन", pages: "डिजिटल ई-बुक", description: "काव्य चौपाल के रचनाकारों की चुनिंदा कविताओं, गीतों, दोहों और छंदों का गरिमामय डिजिटल संकलन।", link: "https://www.facebook.com/KavyaChaupal", pdfData: "", cover: "", createdAt: 1732500001000 }
];

var LS_KEY = "kavya_chaupal_cache_v3";
var FAV_KEY = "kavya_chaupal_favs_v1";
var THEME_KEY = "kavya_chaupal_theme_v1";
var READ_NOTIF_KEY = "kavya_chaupal_read_notifs_v1";

function safeParseJson(str, fallback) {
  try { return JSON.parse(str); } catch (e) { return fallback; }
}

var state = {
  settings: safeParseJson(JSON.stringify(DEFAULT_SETTINGS), {}),
  poems: safeParseJson(JSON.stringify(DEFAULT_POEMS), []),
  poets: safeParseJson(JSON.stringify(DEFAULT_POETS), []),
  admins: safeParseJson(JSON.stringify(DEFAULT_ADMINS), []),
  events: safeParseJson(JSON.stringify(DEFAULT_EVENTS), []),
  videos: safeParseJson(JSON.stringify(DEFAULT_VIDEOS), []),
  competition: safeParseJson(JSON.stringify(DEFAULT_COMPETITION), {}),
  ebooks: safeParseJson(JSON.stringify(DEFAULT_EBOOKS), []),
  comments: [],
  follows: [],
  chaupalSahityaIds: [],
  chaupalSahityaPoets: [],
  messages: [],
  socialChats: [],
  socialGroups: [],
  socialCallRequests: [],
  socialPermissions: [],
  socialUsers: [],
  fcmTokens: [],
  notifications: [
    { id: "notif_welcome", title: "काव्य चौपाल में स्वागत है 🪔", body: "अब आप अपनी रचना पर स्वतः AI भाव-चित्र बना सकते हैं, पुस्तक लाइब्रेरी में PDF जोड़ सकते हैं और अपने निजी कॉर्नर से जुड़ सकते हैं।", type: "system", targetId: "", createdAt: Date.now() - 3600000 }
  ],
  readNotifIds: safeParseJson(window.kcSafeGetLS(READ_NOTIF_KEY, "[]"), []),
  favorites: safeParseJson(window.kcSafeGetLS(FAV_KEY, "[]"), []),
  activeTab: "poems",
  manchSub: "events",
  selectedGenre: "सभी",
  selectedMoodFilter: "सभी",
  selectedPoetFilter: "सभी",
  ebookCategoryFilter: "सभी",
  poemSearch: "",
  activePoetName: null,
  activeAdminId: null,
  readerFontSize: 18,
  currentReaderPoemId: null,
  spotlightIdx: 0,
  adminUnlocked: false,
  adminTab: "poems",
  editingPoemId: null,
  editingMyPoemId: null,
  editingPoetId: null,
  editingAdminId: null,
  tempPoetPhoto: "",
  tempPublicPoetPhoto: "",
  tempAdminPhoto: "",
  tempLogoData: "",
  tempEbookPdfData: "",
  tempEbookPdfBlob: null,
  tempEbookPdfName: "",
  tempEbookPdfSizeKb: 0,
  pendingPoems: [],
  pendingPoets: [],
  submitTab: "poem",
  cornerSubTab: "poems",
  submitSuccessMsg: "",
  lastPublishedPoemId: "",
  riddleIdx: new Date().getDate() % 2,
  riddleAnswered: null,
  antakshariLetter: "क",
  matraInput: "रहिमन पानी राखिए, बिन पानी सब सून।\nपानी गए न ऊबरै, मोती मानुस चून।।",
  bhavTheme: "royal_crimson",
  bhavCustomText: "",
  bhavPoemId: null,
  certTitle: "चौपाल गौरव सम्मान-पत्र",
  certName: "",
  certAward: "प्रथम स्थान विजेता • स्वरचित काव्यपाठ प्रतियोगिता",
  certReason: "काव्य चौपाल के साहित्यिक मंच पर आपकी उत्कृष्ट काव्य प्रस्तुति, भाव-सौंदर्य एवं सारस्वत योगदान के सम्मान में सादर भेंट।",
  certDate: new Date().toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" }),
  certSign: "राहुल द्विवेदी 'स्मित' (संस्थापक, काव्य चौपाल)",
  currentUser: null,
  authMode: "login"
};

// [Zero-Duplicate Guard] Deduplicates any list by id while keeping the richest/freshest record (heals stale caches automatically!)
function kcDedupeListById(list) {
  if (!Array.isArray(list) || list.length < 2) return Array.isArray(list) ? list.filter(Boolean) : [];
  var byId = {};
  var order = [];
  for (var i = 0; i < list.length; i++) {
    var it = list[i];
    if (!it || typeof it !== "object") continue;
    var k = it.id ? String(it.id) : ("__noid_" + i);
    if (!byId[k]) {
      byId[k] = it;
      order.push(k);
    } else {
      var prev = byId[k];
      var prevTs = Number(prev.updatedAt || prev.coverUpdatedAt || prev.createdAt || 0);
      var curTs = Number(it.updatedAt || it.coverUpdatedAt || it.createdAt || 0);
      var base = (curTs >= prevTs) ? Object.assign({}, prev, it) : Object.assign({}, it, prev);
      base.views = Math.max(Number(prev.views || 0), Number(it.views || 0));
      if (!base.customCover) base.customCover = prev.customCover || it.customCover || "";
      if (!base.aiBhavImage) base.aiBhavImage = prev.aiBhavImage || it.aiBhavImage || "";
      if (!base.bhavImage || String(base.bhavImage).indexOf("data:image/svg") === 0) {
        var goodBh = (prev.bhavImage && String(prev.bhavImage).indexOf("http") === 0) ? prev.bhavImage : ((it.bhavImage && String(it.bhavImage).indexOf("http") === 0) ? it.bhavImage : base.bhavImage);
        if (goodBh) base.bhavImage = goodBh;
      }
      if (prev.coverLocked || it.coverLocked) base.coverLocked = true;
      byId[k] = base;
    }
  }
  return order.map(function(k) { return byId[k]; });
}
window.kcDedupeListById = kcDedupeListById;

var cached = safeParseJson(window.kcSafeGetLS(LS_KEY, "null"), null);
if (cached) {
  if (cached.settings) state.settings = Object.assign({}, DEFAULT_SETTINGS, cached.settings, { socials: Object.assign({}, DEFAULT_SETTINGS.socials, cached.settings.socials || {}) });
  if (Array.isArray(cached.poems) && cached.poems.length) state.poems = kcDedupeListById(cached.poems);
  if (Array.isArray(cached.poets) && cached.poets.length) state.poets = kcDedupeListById(cached.poets);
  if (Array.isArray(cached.admins) && cached.admins.length) state.admins = cached.admins;
  if (Array.isArray(cached.events) && cached.events.length) state.events = cached.events;
  if (Array.isArray(cached.videos) && cached.videos.length) state.videos = cached.videos;
  if (cached.competition) state.competition = Object.assign({}, DEFAULT_COMPETITION, cached.competition);
  if (Array.isArray(cached.ebooks) && cached.ebooks.length) state.ebooks = cached.ebooks;
  state.pendingPoems = Array.isArray(cached.pendingPoems) ? cached.pendingPoems : [];
  state.pendingPoets = Array.isArray(cached.pendingPoets) ? cached.pendingPoets : [];
  if (Array.isArray(cached.comments)) state.comments = cached.comments;
  if (Array.isArray(cached.follows)) state.follows = cached.follows;
  if (Array.isArray(cached.chaupalSahityaIds)) state.chaupalSahityaIds = cached.chaupalSahityaIds;
  else if (cached.settings && Array.isArray(cached.settings.chaupalSahityaIds)) state.chaupalSahityaIds = cached.settings.chaupalSahityaIds;
  if (Array.isArray(cached.chaupalSahityaPoets)) state.chaupalSahityaPoets = cached.chaupalSahityaPoets;
  else if (cached.settings && Array.isArray(cached.settings.chaupalSahityaPoets)) state.chaupalSahityaPoets = cached.settings.chaupalSahityaPoets;
  if (Array.isArray(cached.messages)) state.messages = cached.messages;
  if (Array.isArray(cached.socialChats)) state.socialChats = cached.socialChats;
  if (Array.isArray(cached.socialGroups)) state.socialGroups = cached.socialGroups;
  if (Array.isArray(cached.socialCallRequests)) state.socialCallRequests = cached.socialCallRequests;
  if (Array.isArray(cached.socialPermissions)) state.socialPermissions = cached.socialPermissions;
  if (Array.isArray(cached.socialUsers)) state.socialUsers = cached.socialUsers;
  if (Array.isArray(cached.notifications) && cached.notifications.length) state.notifications = cached.notifications;
  if (cached.currentUser && cached.currentUser.email) state.currentUser = cached.currentUser;
}

var _kcSaveCacheTimer = null;
var KC_PHOTO_IDB_NAME = "kc_member_photos_idb_v1";
var KC_PHOTO_IDB_STORE = "photos";
function kcOpenPhotoIdb(cb) {
  try {
    if (typeof indexedDB === "undefined") { cb(null); return; }
    var req = indexedDB.open(KC_PHOTO_IDB_NAME, 1);
    req.onupgradeneeded = function(ev) {
      var db0 = ev.target.result;
      if (!db0.objectStoreNames.contains(KC_PHOTO_IDB_STORE)) db0.createObjectStore(KC_PHOTO_IDB_STORE);
    };
    req.onsuccess = function(ev) { cb(ev.target.result); };
    req.onerror = function() { cb(null); };
  } catch (e) { cb(null); }
}
function kcPersistMemberPhotosToIdb(poets, admins) {
  var map = {};
  var cnt = 0;
  var collect = function(prefix, list) {
    if (!Array.isArray(list)) return;
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (x && x.id && typeof x.photo === "string" && x.photo.indexOf("data:image/") === 0 && x.photo.length > 4000) {
        map[prefix + x.id] = x.photo;
        cnt++;
      }
    }
  };
  collect("p:", poets);
  collect("a:", admins);
  if (!cnt) return;
  kcOpenPhotoIdb(function(idb) {
    if (!idb) return;
    try {
      var tx = idb.transaction(KC_PHOTO_IDB_STORE, "readwrite");
      tx.objectStore(KC_PHOTO_IDB_STORE).put(map, "all_member_photos");
    } catch (e) {}
  });
}
function kcHydrateMemberPhotosFromIdb() {
  kcOpenPhotoIdb(function(idb) {
    if (!idb) return;
    try {
      var tx = idb.transaction(KC_PHOTO_IDB_STORE, "readonly");
      var req = tx.objectStore(KC_PHOTO_IDB_STORE).get("all_member_photos");
      req.onsuccess = function() {
        var map = req.result;
        if (!map || typeof map !== "object") return;
        var updated = false;
        (state.poets || []).forEach(function(pt) {
          if (pt && pt.id && !pt.photo && map["p:" + pt.id]) { pt.photo = map["p:" + pt.id]; updated = true; }
        });
        (state.admins || []).forEach(function(ad) {
          if (ad && ad.id && !ad.photo && map["a:" + ad.id]) { ad.photo = map["a:" + ad.id]; updated = true; }
        });
        if (updated && typeof window.renderAll === "function") window.renderAll();
      };
    } catch (e) {}
  });
}
setTimeout(kcHydrateMemberPhotosFromIdb, 60);
var KC_FULL_CAT_IDB = "kc_full_catalog_idb_v1";
function kcOpenFullCatIdb(cb) {
  try {
    if (typeof indexedDB === "undefined") { cb(null); return; }
    var req = indexedDB.open(KC_FULL_CAT_IDB, 1);
    req.onupgradeneeded = function(e) {
      var d = e.target.result;
      if (!d.objectStoreNames.contains("cat")) d.createObjectStore("cat");
    };
    req.onsuccess = function() { cb(req.result); };
    req.onerror = function() { cb(null); };
  } catch (e) { cb(null); }
}
function kcPersistFullCatalogToIdb(poemsArr, poetsArr) {
  if (!Array.isArray(poemsArr) || !poemsArr.length) return;
  kcOpenFullCatIdb(function(idb) {
    if (!idb) return;
    try {
      var tx = idb.transaction("cat", "readwrite");
      var st = tx.objectStore("cat");
      st.put(poemsArr, "poems");
      if (Array.isArray(poetsArr) && poetsArr.length) st.put(poetsArr, "poets");
    } catch (e) {}
  });
}
function kcHydrateFullCatalogFromIdb() {
  kcOpenFullCatIdb(function(idb) {
    if (!idb) return;
    try {
      var tx = idb.transaction("cat", "readonly");
      var st = tx.objectStore("cat");
      var rP = st.get("poems");
      var rPt = st.get("poets");
      tx.oncomplete = function() {
        var changed = false;
        if (Array.isArray(rP.result) && rP.result.length > (state.poems ? state.poems.length : 0)) {
          state.poems = kcDedupeListById((state.poems || []).concat(rP.result));
          state.poems.sort(function(a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
          changed = true;
        }
        if (Array.isArray(rPt.result) && rPt.result.length > (state.poets ? state.poets.length : 0)) {
          state.poets = kcDedupeListById((state.poets || []).concat(rPt.result));
          state.poets.sort(function(a, b) { return (a.name || "").localeCompare(b.name || "", "hi"); });
          changed = true;
        }
        if (changed && typeof window.renderAll === "function") window.renderAll();
      };
    } catch (e) {}
  });
}
setTimeout(kcHydrateFullCatalogFromIdb, 30);


function _kcWriteCacheSlimNow() {
  _kcSaveCacheTimer = null;
  try {
    if (window.kcIsMediaBusy && window.kcIsMediaBusy()) {
      _kcSaveCacheTimer = setTimeout(_kcWriteCacheSlimNow, 4000);
      return;
    }
    // Offload heavy base64 member portraits + full unlimited poems/poets catalog to IndexedDB!
    kcPersistMemberPhotosToIdb(state.poets, state.admins);
    kcPersistFullCatalogToIdb(state.poems, state.poets);

    var slimList = function(arr, maxLen) {
      if (!Array.isArray(arr)) return [];
      return arr.slice(0, maxLen).map(function(item) {
        if (!item || typeof item !== "object") return item;
        var out = {};
        for (var k in item) {
          if (!Object.prototype.hasOwnProperty.call(item, k)) continue;
          var v = item[k];
          // Keep ALL https:// URLs (including permanent aiBhavImage!) — strip ONLY giant data: blobs (>4KB) from localStorage!
          if (typeof v === "string" && v.indexOf("data:") === 0 && v.length > 4096) {
            out[k] = "";
          } else {
            out[k] = v;
          }
        }
        return out;
      });
    };
    var payload = {
      settings: state.settings,
      poems: slimList(state.poems, 600),
      poets: slimList(state.poets, 350),
      admins: slimList(state.admins, 60),
      events: slimList(state.events, 30),
      videos: slimList(state.videos, 40),
      competition: state.competition,
      ebooks: slimList(state.ebooks, 30),
      pendingPoems: slimList(state.pendingPoems, 20),
      pendingPoets: slimList(state.pendingPoets, 20),
      comments: slimList(state.comments, 80),
      follows: slimList(state.follows, 120),
      chaupalSahityaIds: Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds.slice(0, 100) : [],
      chaupalSahityaPoets: Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets.slice(0, 120) : [],
      messages: slimList(state.messages, 30),
      socialChats: slimList(state.socialChats, 30),
      socialGroups: slimList(state.socialGroups, 20),
      socialCallRequests: [],
      socialPermissions: slimList(state.socialPermissions, 30),
      socialUsers: slimList(state.socialUsers, 60),
      notifications: slimList(state.notifications, 25)
    };
    var serialized = JSON.stringify(payload);
    try {
      localStorage.setItem(LS_KEY, serialized);
    } catch (qErr) {
      // Auto-reclaim legacy bloated base64 cover key & retry so cache NEVER fails!
      try { localStorage.removeItem("kc_ai_bhav_art_v1"); } catch (e2) {}
      try {
        payload.poems = slimList(state.poems, 320);
        payload.comments = [];
        payload.socialChats = [];
        localStorage.setItem(LS_KEY, JSON.stringify(payload));
      } catch (e3) {}
    }
  } catch (e) {}
}

function saveLocalCache(immediate) {
  if (immediate) {
    if (_kcSaveCacheTimer) clearTimeout(_kcSaveCacheTimer);
    _kcWriteCacheSlimNow();
    return;
  }
  if (_kcSaveCacheTimer) clearTimeout(_kcSaveCacheTimer);
  _kcSaveCacheTimer = setTimeout(function() {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(_kcWriteCacheSlimNow, { timeout: 1400 });
    } else {
      _kcWriteCacheSlimNow();
    }
  }, 600);
}

var ROOT_COL = "kavya_chaupal_data";
var seededOnce = false;

function updateSyncUI() {
  var dot = document.getElementById("sync-dot");
  var label = document.getElementById("sync-label");
  var btn = document.getElementById("hdr-brand-btn");
  var statusTxt = "लोकल मोड";
  if (cloudStatus === "live") {
    if (dot) dot.classList.remove("offline");
    statusTxt = "लाइव क्लाउड";
  } else if (cloudStatus === "rule_error") {
    if (dot) dot.classList.add("offline");
    statusTxt = "Rules अपडेट करें";
  } else {
    if (dot) dot.classList.add("offline");
    statusTxt = "लोकल मोड";
  }
  if (label) label.textContent = statusTxt;
  if (dot) dot.title = statusTxt;
  if (btn) btn.title = (state.settings.appName || "काव्य चौपाल") + " • " + statusTxt;
}

function initFirebaseSync() {
  if (window.__KC_FB_SYNC_INIT__) return;
  window.__KC_FB_SYNC_INIT__ = true;
  if (auth) {
    auth.getRedirectResult().then(function(res) {
      if (res && res.user && res.user.email) {
        showToast("Google लॉगिन सफल ✓");
      }
    }).catch(function(err) {
      if (err && err.message && err.code !== "auth/no-auth-event") {
        showToast("Google लॉगिन सूचना: " + err.message.slice(0, 60));
      }
    });
    if (state.currentUser && state.currentUser.email) {
      try {
        syncLinkedProfilesForCurrentUser(state.currentUser);
        listenForIncomingCalls(state.currentUser.email);
      } catch (e) {}
    }
    var _kcNullAuthGraceTimer = null;
    auth.onAuthStateChanged(function(user) {
      if (_kcNullAuthGraceTimer) { clearTimeout(_kcNullAuthGraceTimer); _kcNullAuthGraceTimer = null; }
      if (user && user.email) {
        window.__KC_EXPLICIT_LOGOUT__ = false;
        var cleanEmA = (user.email || "").toLowerCase().trim();
        state.currentUser = {
          uid: user.uid,
          email: cleanEmA,
          displayName: user.displayName || (state.currentUser && state.currentUser.displayName) || "",
          name: (state.currentUser && state.currentUser.name) || user.displayName || "",
          photoURL: user.photoURL || (state.currentUser && state.currentUser.photoURL) || "",
          firebaseVerified: true
        };
        try {
          localStorage.setItem("kc_instant_auth_session_v1", JSON.stringify({
            uid: user.uid,
            email: cleanEmA,
            displayName: state.currentUser.displayName || "",
            name: state.currentUser.name || state.currentUser.displayName || "",
            photoURL: state.currentUser.photoURL || "",
            isAdmin: !!state.adminUnlocked,
            savedAt: Date.now()
          }));
        } catch (e) {}
        saveLocalCache();
      } else {
        var hasCachedLogin = false;
        try { hasCachedLogin = !!localStorage.getItem("kc_instant_auth_session_v1"); } catch (e) {}
        if (window.__KC_EXPLICIT_LOGOUT__ || !hasCachedLogin) {
          state.currentUser = null;
          if (!state._adminUnlockedByPin) state.adminUnlocked = false;
          saveLocalCache();
        } else {
          _kcNullAuthGraceTimer = setTimeout(function() {
            if (auth && !auth.currentUser && !window.__KC_EXPLICIT_LOGOUT__ && navigator.onLine !== false) {
              try { localStorage.removeItem("kc_instant_auth_session_v1"); } catch (e) {}
              state.currentUser = null;
              if (!state._adminUnlockedByPin) state.adminUnlocked = false;
              saveLocalCache();
              renderAll();
            }
          }, 4200);
          return;
        }
      }
      if (state.currentUser && state.currentUser.email) {
        syncLinkedProfilesForCurrentUser(state.currentUser);
        listenForIncomingCalls(state.currentUser.email);
      }
      renderAll();
      var sm = document.getElementById("submit-modal");
      if (sm && sm.classList.contains("open")) renderSubmitModal();
      var am = document.getElementById("admin-modal");
      if (am && am.classList.contains("open")) renderAdminStudio();
    });
  }
  if (!db) {
    cloudStatus = "offline";
    updateSyncUI();
    return;
  }
  try {
    var cachedUserEmail = (state.currentUser && state.currentUser.email) || "";
    if (!cachedUserEmail && cached && cached.currentUser && cached.currentUser.email) {
      cachedUserEmail = cached.currentUser.email;
    }
    if (cachedUserEmail) {
      listenForIncomingCalls(cachedUserEmail);
    }
  } catch (e) {}
  var rootRef = db.collection(ROOT_COL);
  var _kcColFingerprints = {};
  var _kcBgDirtyKeys = {};
  var _kcBgFlushTimer = null;

  function kcUpdateHeaderBadgesInPlace() {
    try {
      var favB = document.getElementById("hdr-fav-badge");
      if (favB) { favB.textContent = state.favorites.length; favB.classList.toggle("show", state.favorites.length > 0); }
      var unreadN = typeof getUnreadNotificationsCount === "function" ? getUnreadNotificationsCount() : 0;
      var notB = document.getElementById("hdr-notif-badge");
      if (notB) { notB.textContent = unreadN; notB.classList.toggle("show", unreadN > 0); }
      var unreadM = (state.messages || []).filter(function(m) { return !m.adminReply; }).length;
      var penB = document.getElementById("hdr-pending-badge");
      if (penB) { penB.textContent = unreadM; penB.classList.toggle("show", unreadM > 0); }
    } catch (e) {}
  }

  function kcUpdateOnlineChipInPlace() {
    try {
      if (!state.currentUser || !state.currentUser.email) return;
      var em = state.currentUser.email.toLowerCase().trim();
      var activeList = (typeof getCurrentlyActiveMembers === "function") ? getCurrentlyActiveMembers(em) : [];
      var slot = document.getElementById("kc-top-online-chip");
      if (slot) {
        var nextHtml = activeList.length
          ? ("<span style=\"display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:999px; background:rgba(34,197,94,0.16); border:1px solid #22C55E; color:#15803D; font-size:11px; font-weight:700;\">🟢 " + activeList.length + " ऑनलाइन</span>")
          : "<span style=\"font-size:11px; color:var(--text-muted);\">🔵 आप सक्रिय हैं</span>";
        window.kcSetHtmlIfChanged(slot, nextHtml);
      }
      var vtOn = document.getElementById("kc-vt-online-num");
      if (vtOn) {
        vtOn.textContent = String(Math.max(1, activeList.length + 1));
      }
    } catch (e) {}
  }

  // SILENT BACKGROUND SYNC FLUSHER: batches all rapid Firestore arrivals over 320ms and ONLY updates the visible tab if relevant!
  function kcFlushSilentBgSync() {
    _kcBgFlushTimer = null;
    var dirty = _kcBgDirtyKeys;
    _kcBgDirtyKeys = {};
    if (isUserTypingInForm() || (window.kcIsMediaBusy && window.kcIsMediaBusy())) return;

    kcUpdateHeaderBadgesInPlace();
    if (dirty.socialUsers) kcUpdateOnlineChipInPlace();

    var tab = state.activeTab || "poems";
    var mSub = state.manchSub || "events";
    var needFullTabSync = false;

    if (tab === "poems" && (dirty.poems || dirty.settings || dirty.poets)) needFullTabSync = true;
    else if (tab === "kosh" && (dirty.poems || dirty.poets)) needFullTabSync = true;
    else if (tab === "poets" && (dirty.poets || dirty.poems || dirty.follows)) needFullTabSync = true;
    else if (tab === "manch") {
      if ((mSub === "events" && dirty.events) ||
          (mSub === "videos" && dirty.videos) ||
          (mSub === "ebooks" && dirty.ebooks) ||
          (mSub === "competition" && dirty.competition)) {
        needFullTabSync = true;
      }
    }
    else if ((tab === "admins" || tab === "about") && (dirty.admins || dirty.poets || dirty.settings)) needFullTabSync = true;
    else if ((tab === "favorites" || tab === "sahitya") && (dirty.poems || dirty.settings)) needFullTabSync = true;
    else if (tab === "corner" && (dirty.poems || dirty.poets || dirty.admins || dirty.pendingPoems || dirty.pendingPoets || dirty.messages || dirty.follows)) needFullTabSync = true;
    else if (tab === "social" && (dirty.socialChats || dirty.socialGroups || dirty.socialCallRequests || dirty.socialPermissions || (dirty.socialUsers && (!window.chaupalSocialState || chaupalSocialState.subTab !== "call")))) needFullTabSync = true;

    if (dirty.videos && tab === "poems" && typeof renderActiveLiveBroadcastBanner === "function") {
      try { renderActiveLiveBroadcastBanner(); } catch (e) {}
    }

    if (needFullTabSync) {
      renderAll();
    } else if ((dirty.poets || dirty.admins) && typeof renderTopAccountBar === "function") {
      renderTopAccountBar();
    }

    var nModal = document.getElementById("notif-modal");
    if (dirty.notifications && nModal && nModal.classList.contains("open") && typeof renderNotificationsModal === "function") {
      try { renderNotificationsModal(); } catch (e) {}
    }
  }

  function kcScheduleSilentBgSync(stateKey) {
    _kcBgDirtyKeys[stateKey] = true;
    if (_kcBgFlushTimer) clearTimeout(_kcBgFlushTimer);
    _kcBgFlushTimer = setTimeout(kcFlushSilentBgSync, 320);
  }
  window.kcScheduleSilentBgSync = kcScheduleSilentBgSync;

  // ==================== [v25.26] HYPER-SCALE HYBRID EDGE-CACHE + LEAN FIRESTORE ENGINE ====================
  var _kcSocialUnsubs = [];
  var _kcSocialDetachTimer = null;
  var _kcLiveRelayUnsub = null;
  var _kcAdminCornerLoadedAt = 0;
  window.__KC_EDGE_CATALOG_STATUS__ = "connecting";

  function kcApplyListIntoState(stateKey, list, sortField) {
    if (!Array.isArray(list)) return;
    // [Phase-1 Zero-Wipe Guard] Never let an empty or transient snapshot wipe loaded poems/poets/admins!
    if ((stateKey === "poems" || stateKey === "poets" || stateKey === "admins") &&
        list.length === 0 && Array.isArray(state[stateKey]) && state[stateKey].length > 0) {
      return;
    }
    var arr = list.slice();
    // [v25.30] Never let a cached /catalog/extra snapshot wipe out a real-time active LIVE broadcast!
    if (stateKey === "videos" && Array.isArray(state.videos)) {
      var seenVid = {};
      arr.forEach(function(v) { if (v && v.id) seenVid[v.id] = true; });
      state.videos.forEach(function(v) {
        if (v && v.isLive && v.id && !seenVid[v.id]) {
          arr.unshift(v);
          seenVid[v.id] = true;
        }
      });
    }
    // [Zero-Duplicate Map Merge] NEVER let stale Edge Cache wipe local saves AND NEVER shift array indices!
    if (stateKey === "poems" || stateKey === "poets" || stateKey === "pendingPoems" || stateKey === "pendingPoets") {
      var mapById = {};
      var orderKeys = [];
      for (var si = 0; si < arr.length; si++) {
        var item0 = arr[si];
        if (!item0 || !item0.id) continue;
        if (!mapById[item0.id]) { mapById[item0.id] = item0; orderKeys.push(item0.id); }
        else {
          var p0 = mapById[item0.id];
          mapById[item0.id] = (Number(item0.updatedAt || item0.createdAt || 0) >= Number(p0.updatedAt || p0.createdAt || 0))
            ? Object.assign({}, p0, item0) : Object.assign({}, item0, p0);
        }
      }
      var recMap = (window.__KC_RECENT_LOCAL_SAVES__ && window.__KC_RECENT_LOCAL_SAVES__[stateKey]) || {};
      var nowR = Date.now();
      Object.keys(recMap).forEach(function(rid) {
        var ent = recMap[rid];
        if (!ent || !ent.doc || (nowR - (ent.savedAt || 0)) > 600000) return;
        if (!mapById[rid]) {
          mapById[rid] = ent.doc;
          orderKeys.unshift(rid);
        } else {
          var remoteItem = mapById[rid];
          if (Number(ent.doc.updatedAt || ent.savedAt || 0) > Number(remoteItem.updatedAt || remoteItem.createdAt || 0)) {
            mapById[rid] = Object.assign({}, remoteItem, ent.doc);
          }
        }
      });
      var pendSec = stateKey === "pendingPoems" ? "pending_poems" : (stateKey === "pendingPoets" ? "pending_poets" : stateKey);
      if (typeof kcReadRetryQueue === "function") {
        kcReadRetryQueue().forEach(function(qItem) {
          if (qItem && qItem.section === pendSec && qItem.id && qItem.data && !mapById[qItem.id]) {
            mapById[qItem.id] = qItem.data;
            orderKeys.unshift(qItem.id);
          }
        });
      }
      arr = orderKeys.map(function(k) { return mapById[k]; });
    }
    if (sortField === "name") {
      arr.sort(function(a, b) { return (a.name || "").localeCompare(b.name || "", "hi"); });
    } else if (sortField === "order") {
      arr.sort(function(a, b) { return (Number(a.order) || 99) - (Number(b.order) || 99); });
    } else if (sortField) {
      arr.sort(function(a, b) { return (Number(b[sortField]) || 0) - (Number(a[sortField]) || 0); });
    }
    if (typeof window.kcMergePendingViewsIntoCloudList === "function") {
      window.kcMergePendingViewsIntoCloudList(stateKey, arr);
    }
    var fp = window.kcCollectionFingerprint(arr);
    if (_kcColFingerprints[stateKey] === fp) {
      if (stateKey === "poems" || stateKey === "poets" || stateKey === "videos") {
        var curArr = state[stateKey] || [];
        var byIdCur = {};
        for (var ci = 0; ci < curArr.length; ci++) {
          if (curArr[ci] && curArr[ci].id) byIdCur[curArr[ci].id] = curArr[ci];
        }
        for (var li = 0; li < arr.length; li++) {
          var nu = arr[li];
          var ex = nu && byIdCur[nu.id];
          if (!ex) continue;
          var bestV = Math.max(Number(ex.views || 0), Number(nu.views || 0));
          if (bestV !== Number(ex.views || 0)) {
            ex.views = bestV;
            if (stateKey === "poems" && typeof kcUpdatePoemViewsDomInPlace === "function") kcUpdatePoemViewsDomInPlace(ex.id, bestV, ex.poet);
            else if (stateKey === "poets" && typeof kcUpdatePoetViewsDomInPlace === "function") kcUpdatePoetViewsDomInPlace(ex.id, bestV, ex.hideViews);
            else if (stateKey === "videos" && typeof kcUpdateVideoViewsDomInPlace === "function") kcUpdateVideoViewsDomInPlace(ex.id, bestV);
          }
          if (stateKey === "poems") {
            if (nu.daad) ex.daad = nu.daad;
            var nuCov = (typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(nu) : (nu.customCover || nu.aiBhavImage || "");
            var exCov = (typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(ex) : (ex.customCover || ex.aiBhavImage || "");
            if (nuCov && nuCov !== exCov && nuCov.indexOf("http") === 0) {
              ex.aiBhavImage = nu.aiBhavImage || nuCov;
              if (nu.customCover) ex.customCover = nu.customCover;
              if (!ex.customCover) ex.bhavImage = nuCov;
              ex.coverLocked = true;
              if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(ex.id, nuCov);
            }
          }
        }
      }
      window.__kcCloudCollectionsLoaded = window.__kcCloudCollectionsLoaded || {};
      window.__kcCloudCollectionsLoaded[stateKey] = true;
      return;
    }
    if (stateKey === "poems" && Array.isArray(state.poems) && state.poems.length) {
      var _prevMetaMap = {};
      for (var _ai = 0; _ai < state.poems.length; _ai++) {
        var _op = state.poems[_ai];
        if (_op && _op.id) {
          _prevMetaMap[_op.id] = {
            aiBhavImage: _op.aiBhavImage || "",
            customCover: _op.customCover || "",
            bhavImage: _op.bhavImage || "",
            isCustomUploadedCover: !!_op.isCustomUploadedCover,
            coverLocked: !!_op.coverLocked,
            recitationUrl: _op.recitationUrl || "",
            hasRecitation: !!_op.hasRecitation
          };
        }
      }
      for (var _aj = 0; _aj < arr.length; _aj++) {
        var _np = arr[_aj];
        if (!_np || !_np.id) continue;
        var _pm = _prevMetaMap[_np.id];
        if (_pm) {
          if (!_np.customCover && _pm.customCover) _np.customCover = _pm.customCover;
          if (!_np.aiBhavImage && _pm.aiBhavImage) _np.aiBhavImage = _pm.aiBhavImage;
          if ((!_np.bhavImage || String(_np.bhavImage).indexOf("data:image/svg+xml") === 0) && _pm.bhavImage && String(_pm.bhavImage).indexOf("data:image/svg+xml") !== 0) {
            _np.bhavImage = _pm.bhavImage;
          }
          if (!_np.isCustomUploadedCover && _pm.isCustomUploadedCover) _np.isCustomUploadedCover = true;
          if (!_np.coverLocked && _pm.coverLocked) _np.coverLocked = true;
          if (!_np.recitationUrl && _pm.recitationUrl) _np.recitationUrl = _pm.recitationUrl;
          if (!_np.hasRecitation && _pm.hasRecitation) _np.hasRecitation = true;
        }
      }
    }
    if (stateKey === "poems" && arr.length && typeof window.kcPreloadTopPoemCovers === "function") {
      try { window.kcPreloadTopPoemCovers(arr); } catch (e) {}
    }
    _kcColFingerprints[stateKey] = fp;
    state[stateKey] = arr;
    window.__kcCloudCollectionsLoaded = window.__kcCloudCollectionsLoaded || {};
    window.__kcCloudCollectionsLoaded[stateKey] = true;
    if ((stateKey === "poets" || stateKey === "admins" || stateKey === "pendingPoets") && typeof window.kcRefreshLoggedInProfileNow === "function") {
      try { window.kcRefreshLoggedInProfileNow(true); } catch (e) {}
    }
    saveLocalCache();
    kcScheduleSilentBgSync(stateKey);
  }

  function kcApplySettingsDoc(data) {
    if (!data || typeof data !== "object") return;
    cloudStatus = "live";
    updateSyncUI();
    var nextSettings = Object.assign({}, DEFAULT_SETTINGS, data, { socials: Object.assign({}, DEFAULT_SETTINGS.socials, data.socials || {}) });
    var nextSig = window.kcFastHash(JSON.stringify({ n: nextSettings.appName, t: nextSettings.tagline, s: data.chaupalSahityaIds || [], sp: data.chaupalSahityaPoets || [], w: nextSettings.pushWebhookUrl || "" }));
    state.settings = nextSettings;
    if (Array.isArray(data.chaupalSahityaIds)) state.chaupalSahityaIds = data.chaupalSahityaIds;
    if (Array.isArray(data.chaupalSahityaPoets)) state.chaupalSahityaPoets = data.chaupalSahityaPoets;
    saveLocalCache();
    if (_kcColFingerprints.settings !== nextSig) {
      _kcColFingerprints.settings = nextSig;
      kcScheduleSilentBgSync("settings");
    }
  }

  function kcOneShotCollection(colName, stateKey, sortField, limitCount) {
    var q = rootRef.doc(colName).collection("items");
    if (limitCount && sortField && sortField !== "name" && sortField !== "order") {
      q = q.orderBy(sortField, "desc").limit(limitCount);
    }
    return q.get().then(function(snap) {
      if (!snap.empty) {
        var list = [];
        snap.forEach(function(d) { list.push(Object.assign({ id: d.id }, d.data() || {})); });
        kcApplyListIntoState(stateKey, list, sortField);
      }
    }).catch(function(err) {
      if (err && err.code === "permission-denied") { cloudStatus = "rule_error"; updateSyncUI(); }
    });
  }

  function kcGetEdgeBaseUrl() {
    var cur = (window.state && state.settings && state.settings.pushWebhookUrl) ? String(state.settings.pushWebhookUrl).trim() : "";
    if (!/^https:\/\//i.test(cur)) cur = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    return cur.replace(/\/+$/, "");
  }

  function kcFetchCatalogPart(part, forceFresh) {
    var url = kcGetEdgeBaseUrl() + "/catalog/" + part + (forceFresh ? ("?fresh=1&t=" + Date.now()) : "");
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var tId = ctrl ? setTimeout(function() { try { ctrl.abort(); } catch (e) {} }, 12000) : null;
    var fOpts = { method: "GET", cache: forceFresh ? "no-store" : "default" };
    if (ctrl) fOpts.signal = ctrl.signal;
    return fetch(url, fOpts).then(function(r) {
      if (tId) clearTimeout(tId);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }, function(err) {
      if (tId) clearTimeout(tId);
      throw err;
    }).then(function(d) {
      if (!d || !d.ok) throw new Error("bad_catalog");
      window.__KC_EDGE_CATALOG_STATUS__ = "edge_live";
      cloudStatus = "live";
      updateSyncUI();
      if (part === "core") {
        if (d.settings) kcApplySettingsDoc(d.settings);
        if (Array.isArray(d.poems) && d.poems.length) {
          var curPLen = Array.isArray(state.poems) ? state.poems.length : 0;
          // [Zero-Poem-Loss Shield] If incoming Edge list is truncated OR suspiciously smaller (>20% drop), MERGE with existing poems & verify directly from Firestore!
          var suspectTruncP = (d.poemsComplete === false) || (curPLen >= 25 && d.poems.length < Math.floor(curPLen * 0.80));
          var _poemsIn = suspectTruncP ? kcDedupeListById(d.poems.concat(state.poems || [])) : d.poems;
          kcApplyListIntoState("poems", _poemsIn, "createdAt");
          if (d.poemsComplete === false || suspectTruncP) kcOneShotCollection("poems", "poems", "createdAt");
        }
        if (Array.isArray(d.poets) && d.poets.length) {
          var curPtLen = Array.isArray(state.poets) ? state.poets.length : 0;
          var suspectTruncPt = (d.poetsComplete === false) || (curPtLen >= 15 && d.poets.length < Math.floor(curPtLen * 0.80));
          var _poetsIn = suspectTruncPt ? kcDedupeListById(d.poets.concat(state.poets || [])) : d.poets;
          kcApplyListIntoState("poets", _poetsIn, "name");
          if (d.poetsComplete === false || suspectTruncPt) kcOneShotCollection("poets", "poets", "name");
        }
        if (Array.isArray(d.admins) && d.admins.length) kcApplyListIntoState("admins", d.admins, "order");
        saveLocalCache(true);
        if (Array.isArray(d.customRiddles) && d.customRiddles.length) {
          d.customRiddles.sort(function(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
          state.customRiddles = d.customRiddles;
          try { localStorage.setItem("kavya_chaupal_custom_riddles_v1", JSON.stringify(d.customRiddles)); } catch (e) {}
          if (typeof renderDailyRiddle === "function") try { renderDailyRiddle(); } catch (e) {}
        }
        if (Array.isArray(d.customSahityakars) && d.customSahityakars.length) {
          d.customSahityakars.sort(function(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
          state.customSahityakars = d.customSahityakars;
          try { localStorage.setItem("kavya_chaupal_custom_sahityakars_v1", JSON.stringify(d.customSahityakars)); } catch (e) {}
          if (typeof renderDailyJayantiCorner === "function") try { renderDailyJayantiCorner(); } catch (e) {}
        }
        if (typeof window.kcApplyEdgeTelemetryData === "function") {
          try { window.kcApplyEdgeTelemetryData(d.analyticsStats, d.analyticsDaily); } catch (e) {}
        }
      } else {
        if (Array.isArray(d.events) && d.events.length) kcApplyListIntoState("events", d.events, "createdAt");
        if (Array.isArray(d.videos) && d.videos.length) kcApplyListIntoState("videos", d.videos, "createdAt");
        if (Array.isArray(d.ebooks) && d.ebooks.length) kcApplyListIntoState("ebooks", d.ebooks, "createdAt");
        if (d.competition) {
          state.competition = Object.assign({}, DEFAULT_COMPETITION, d.competition);
          saveLocalCache();
          kcScheduleSilentBgSync("competition");
        }
        if (Array.isArray(d.comments) && d.comments.length) kcApplyListIntoState("comments", d.comments, "createdAt");
        if (Array.isArray(d.follows) && d.follows.length) kcApplyListIntoState("follows", d.follows, "createdAt");
        if (Array.isArray(d.socialUsers) && d.socialUsers.length) kcApplyListIntoState("socialUsers", d.socialUsers, "updatedAt");
        if (Array.isArray(d.customChhands) && d.customChhands.length) {
          state.customChhands = d.customChhands;
          try { localStorage.setItem("kavya_chaupal_custom_chhands_v1", JSON.stringify(d.customChhands)); } catch (e) {}
          if (typeof window.syncCustomChhandsIntoEngine === "function") try { window.syncCustomChhandsIntoEngine(); } catch (e) {}
        }
        if (Array.isArray(d.studioMusic) && typeof window.kcApplyEdgeStudioMusic === "function") {
          try { window.kcApplyEdgeStudioMusic(d.studioMusic); } catch (e) {}
        }
        if (Array.isArray(d.aroozLexicon) && d.aroozLexicon.length) {
          try { localStorage.setItem("kc_cloud_arooz_lex_v2542", JSON.stringify(d.aroozLexicon)); } catch (e) {}
          if (typeof window.kcApplyAroozCloudLexicon === "function") {
            try { window.kcApplyAroozCloudLexicon(d.aroozLexicon); } catch (e) {}
          }
        }
        if (Array.isArray(d.shabdakosh) && d.shabdakosh.length) {
          if (typeof window.kcApplyCloudShabdakosh === "function") {
            try { window.kcApplyCloudShabdakosh(d.shabdakosh); } catch (e) {}
          }
        }
      }
      return true;
    }).catch(function() {
      window.__KC_EDGE_CATALOG_STATUS__ = "firestore_fallback";
      if (part === "core") {
        rootRef.doc("settings").get().then(function(docSnap) {
          if (docSnap.exists) kcApplySettingsDoc(docSnap.data() || {});
          else if (!seededOnce) seedInitialCloudData();
        }).catch(function(err) {
          cloudStatus = (err && err.code === "permission-denied") ? "rule_error" : "offline";
          updateSyncUI();
        });
        kcOneShotCollection("poems", "poems", "createdAt");
        kcOneShotCollection("poets", "poets", "name");
        kcOneShotCollection("admins", "admins", "order");
      } else {
        kcOneShotCollection("events", "events", "createdAt");
        kcOneShotCollection("videos", "videos", "createdAt");
        kcOneShotCollection("ebooks", "ebooks", "createdAt");
        kcOneShotCollection("comments", "comments", "createdAt", 150);
        kcOneShotCollection("follows", "follows", "createdAt");
        kcOneShotCollection("social_users", "socialUsers", "updatedAt");
        rootRef.doc("custom_chhands").collection("items").get().then(function(snap) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          if (arr.length) {
            state.customChhands = arr;
            try { localStorage.setItem("kavya_chaupal_custom_chhands_v1", JSON.stringify(arr)); } catch (e) {}
            if (typeof window.syncCustomChhandsIntoEngine === "function") try { window.syncCustomChhandsIntoEngine(); } catch (e) {}
          }
        }).catch(function() {});
        rootRef.doc("custom_riddles").collection("items").get().then(function(snap) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          if (arr.length) {
            arr.sort(function(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
            state.customRiddles = arr;
            try { localStorage.setItem("kavya_chaupal_custom_riddles_v1", JSON.stringify(arr)); } catch (e) {}
            if (typeof renderDailyRiddle === "function") try { renderDailyRiddle(); } catch (e) {}
          }
        }).catch(function() {});
        rootRef.doc("custom_sahityakars").collection("items").get().then(function(snap) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          if (arr.length) {
            arr.sort(function(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
            state.customSahityakars = arr;
            try { localStorage.setItem("kavya_chaupal_custom_sahityakars_v1", JSON.stringify(arr)); } catch (e) {}
            if (typeof renderDailyJayantiCorner === "function") try { renderDailyJayantiCorner(); } catch (e) {}
          }
        }).catch(function() {});
        rootRef.doc("studio_music").collection("items").get().then(function(snap) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          if (arr.length && typeof window.kcApplyEdgeStudioMusic === "function") {
            try { window.kcApplyEdgeStudioMusic(arr); } catch (e) {}
          }
        }).catch(function() {});
        rootRef.doc("competition").get().then(function(docSnap) {
          if (docSnap.exists) {
            state.competition = Object.assign({}, DEFAULT_COMPETITION, docSnap.data());
            saveLocalCache();
            kcScheduleSilentBgSync("competition");
          }
        }).catch(function() {});
      }
      return false;
    });
  }

  window.kcRefreshCloudCatalogNow = function(forceFresh) {
    return kcFetchCatalogPart("core", !!forceFresh).then(function() {
      return kcFetchCatalogPart("extra", !!forceFresh);
    });
  };

  var _kcPurgeEdgeTimers = {};
  window.kcPurgeEdgeCatalog = function(section) {
    try {
      var coreCols = { settings: 1, poems: 1, poets: 1, admins: 1, custom_riddles: 1, custom_sahityakars: 1 };
      var extraCols = { events: 1, videos: 1, ebooks: 1, competition: 1, comments: 1, follows: 1, social_users: 1, custom_chhands: 1, studio_music: 1, arooz_lexicon: 1, shabdakosh: 1 };
      var part = (section === "core" || section === "extra" || section === "both") ? section : (coreCols[section] ? "core" : (extraCols[section] ? "extra" : ""));
      if (!part) return;
      // 1.2s per-part debounce coalesces bulk Admin merges/saves into 1 clean KV purge (prevents 1-write/sec KV throttling!)
      if (_kcPurgeEdgeTimers[part]) clearTimeout(_kcPurgeEdgeTimers[part]);
      _kcPurgeEdgeTimers[part] = setTimeout(function() {
        delete _kcPurgeEdgeTimers[part];
        fetch(kcGetEdgeBaseUrl() + "/catalog/purge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ part: part })
        }).catch(function() {});
      }, 1200);
    } catch (e) {}
  };

  window.kcEnsureSocialLiveSync = function() {
    if (_kcSocialDetachTimer) { clearTimeout(_kcSocialDetachTimer); _kcSocialDetachTimer = null; }
    if (_kcSocialUnsubs.length) return;
    var bindLive = function(colName, stateKey, sortField, lim, useServerOrder) {
      var q = rootRef.doc(colName).collection("items");
      if (lim && useServerOrder && sortField) q = q.orderBy(sortField, "desc").limit(lim);
      else if (lim) q = q.limit(lim);
      var unsub = q.onSnapshot(function(snap) {
        if (!snap.empty) {
          var list = [];
          snap.forEach(function(d) { list.push(Object.assign({ id: d.id }, d.data() || {})); });
          kcApplyListIntoState(stateKey, list, sortField);
        }
      }, function() {});
      _kcSocialUnsubs.push(unsub);
    };
    bindLive("social_chats", "socialChats", "createdAt", 80, true);
    bindLive("social_groups", "socialGroups", "createdAt", 60, false);
    bindLive("social_call_requests", "socialCallRequests", "createdAt", 60, false);
    bindLive("social_permissions", "socialPermissions", "updatedAt", 120, false);
    bindLive("social_users", "socialUsers", "updatedAt", 200, false);
  };

  window.kcScheduleSocialLiveDetach = function() {
    if (!_kcSocialUnsubs.length) return;
    if (_kcSocialDetachTimer) clearTimeout(_kcSocialDetachTimer);
    _kcSocialDetachTimer = setTimeout(function() {
      if (state.activeTab === "social") return;
      _kcSocialUnsubs.forEach(function(fn) { try { fn(); } catch (e) {} });
      _kcSocialUnsubs = [];
    }, 20000);
  };

  window.kcLoadAdminAndCornerData = function(forceNow) {
    var nowMs = Date.now();
    if (!forceNow && (nowMs - _kcAdminCornerLoadedAt) < 120000) return;
    _kcAdminCornerLoadedAt = nowMs;
    var isAdmNow = (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) || !!(window.state && state.adminUnlocked);
    // ZERO-QUOTA-BURN RULE:
    // - Regular members tapping 'मेरा कॉर्नर' NEVER scan all poems/poets/messages — ONLY fetch their own poems (~5 reads)!
    // - Admins load pending queues + messages + recent social users (poems/poets already served at 0 reads from KV Edge Catalog!)
    if (isAdmNow) {
      kcOneShotCollection("pending_poems", "pendingPoems", "submittedAt", 80);
      kcOneShotCollection("pending_poets", "pendingPoets", "submittedAt", 80);
      kcOneShotCollection("social_users", "socialUsers", "updatedAt", 100);
      kcOneShotCollection("messages", "messages", "createdAt", 60);
      if (forceNow && typeof window.kcRefreshCloudCatalogNow === "function") {
        window.kcRefreshCloudCatalogNow(true).catch(function() {});
      }
      if (typeof window.kcLoadAdminTelemetryLogsNow === "function") {
        try { window.kcLoadAdminTelemetryLogsNow(forceNow); } catch (e) {}
      }
    } else if (state.currentUser && state.currentUser.email) {
      var myEmC = String(state.currentUser.email || "").toLowerCase().trim();
      if (myEmC && db) {
        rootRef.doc("pending_poets").collection("items").where("ownerEmail", "==", myEmC).limit(3).get().then(function(s) {
          if (s && !s.empty) {
            var arrP = Array.isArray(state.pendingPoets) ? state.pendingPoets.slice() : [];
            s.forEach(function(d) {
              var obj = Object.assign({ id: d.id }, d.data() || {});
              var idx = arrP.findIndex(function(x) { return x && x.id === obj.id; });
              if (idx >= 0) arrP[idx] = obj; else arrP.push(obj);
            });
            state.pendingPoets = arrP;
          }
        }).catch(function() {});
      }
    }
    if (state.currentUser && state.currentUser.email && typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
      window.kcFetchMyPoemsDirectlyFromFirestore(state.currentUser.email);
    }
  };

  window.kcEnsureLiveRelaySync = function(enableFlag) {
    if (!enableFlag) {
      if (_kcLiveRelayUnsub) { try { _kcLiveRelayUnsub(); } catch (e) {} _kcLiveRelayUnsub = null; }
      return;
    }
    if (_kcLiveRelayUnsub) return;
    _kcLiveRelayUnsub = rootRef.doc("live_relay").onSnapshot(function(docSnap) {
      try {
        if (!docSnap.exists) return;
        var rd = docSnap.data() || {};
        var isAct = !!(rd.active && rd.frameData && (Date.now() - Number(rd.updatedAt || 0) < 12000));
        window.chaupalLiveRelayState = {
          active: isAct,
          frameData: isAct ? rd.frameData : "",
          title: rd.title || "",
          poet: rd.poet || "",
          city: rd.city || "",
          poem: rd.poem || "",
          guest: rd.guest || "",
          updatedAt: rd.updatedAt || 0
        };
        var imgEl = document.getElementById("viewer-live-relay-img");
        var rtcEl = document.getElementById("viewer-live-rtc-video");
        var phEl = document.getElementById("viewer-live-rtc-placeholder") || document.getElementById("viewer-live-relay-placeholder");
        var rtcActive = !!(rtcEl && rtcEl.style.display !== "none");
        if (isAct && imgEl && !rtcActive) {
          imgEl.src = rd.frameData;
          imgEl.style.display = "block";
          if (phEl) phEl.style.display = "none";
        } else if ((!isAct || rtcActive) && imgEl) {
          imgEl.style.display = "none";
        }
      } catch (e) {}
    }, function() {});
  };

  // [v26.05] Direct Firestore Personal Poems Recovery — guarantees logged-in poet ALWAYS gets 100% of their poems even right after Clear Data!
  window.kcFetchMyPoemsDirectlyFromFirestore = function(emailOverride, poetNameOverride) {
    if (!db) return Promise.resolve(0);
    var em = String(emailOverride || (state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
    if (!em) return Promise.resolve(0);
    var profObj = (typeof getPoetByEmail === "function") ? getPoetByEmail(em) : null;
    var pName = String(poetNameOverride || (profObj && profObj.name) || "").trim();
    var foundPoems = [];
    var foundPend = [];
    var jobs = [
      rootRef.doc("poems").collection("items").where("ownerEmail", "==", em).get().then(function(snap) {
        snap.forEach(function(d) { foundPoems.push(Object.assign({ id: d.id }, d.data() || {})); });
      }).catch(function() {})
    ];
    var primEmP = String((profObj && profObj.ownerEmail) || "").toLowerCase().trim();
    if (primEmP && primEmP !== em) {
      jobs.push(
        rootRef.doc("poems").collection("items").where("ownerEmail", "==", primEmP).get().then(function(snap) {
          snap.forEach(function(d) { foundPoems.push(Object.assign({ id: d.id }, d.data() || {})); });
        }).catch(function() {})
      );
      jobs.push(
        rootRef.doc("pending_poems").collection("items").where("ownerEmail", "==", primEmP).get().then(function(snap) {
          snap.forEach(function(d) { foundPend.push(Object.assign({ id: d.id }, d.data() || {})); });
        }).catch(function() {})
      );
    }
    if (pName) {
      jobs.push(
        rootRef.doc("poems").collection("items").where("poet", "==", pName).get().then(function(snap) {
          snap.forEach(function(d) { foundPoems.push(Object.assign({ id: d.id }, d.data() || {})); });
        }).catch(function() {})
      );
    }
    jobs.push(
      rootRef.doc("pending_poems").collection("items").where("ownerEmail", "==", em).get().then(function(snap) {
        snap.forEach(function(d) { foundPend.push(Object.assign({ id: d.id }, d.data() || {})); });
      }).catch(function() {})
    );
    return Promise.all(jobs).then(function() {
      var added = 0;
      if (foundPoems.length) {
        // [Zero-Duplicate Map Merge] Merge ownerEmail + poet queries safely by ID — ZERO unshift index corruption!
        var mergedMap = {};
        var mergedOrder = [];
        (state.poems || []).forEach(function(x) {
          if (!x || !x.id) return;
          if (!mergedMap[x.id]) { mergedMap[x.id] = x; mergedOrder.push(x.id); }
        });
        foundPoems.forEach(function(fp) {
          if (!fp || !fp.id) return;
          if (!mergedMap[fp.id]) {
            mergedMap[fp.id] = fp;
            mergedOrder.unshift(fp.id);
            added++;
          } else {
            var cur = mergedMap[fp.id];
            var merged = (Number(fp.updatedAt || fp.createdAt || 0) >= Number(cur.updatedAt || cur.createdAt || 0))
              ? Object.assign({}, cur, fp) : Object.assign({}, fp, cur);
            merged.views = Math.max(Number(cur.views || 0), Number(fp.views || 0));
            if (!merged.customCover) merged.customCover = cur.customCover || fp.customCover || "";
            if (!merged.aiBhavImage) merged.aiBhavImage = cur.aiBhavImage || fp.aiBhavImage || "";
            if (cur.coverLocked || fp.coverLocked) merged.coverLocked = true;
            mergedMap[fp.id] = merged;
          }
        });
        state.poems = mergedOrder.map(function(k) { return mergedMap[k]; });
        state.poems.sort(function(a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
      }
      if (foundPend.length) {
        var byPid = {};
        (state.pendingPoems || []).forEach(function(x) { if (x && x.id) byPid[x.id] = true; });
        foundPend.forEach(function(pp) {
          if (pp && pp.id && !byPid[pp.id]) { state.pendingPoems.unshift(pp); byPid[pp.id] = true; added++; }
        });
      }
      if (added > 0) {
        saveLocalCache(true);
        kcScheduleSilentBgSync("poems");
        kcScheduleSilentBgSync("pendingPoems");
      }
      return foundPoems.length + foundPend.length;
    }).catch(function() { return 0; });
  };

  var _hadLocalCacheAtBoot = !!cached;
  var _callFastBoot = !!(window.isLaunchingForCall || (window.KCNativeNotify && typeof window.KCNativeNotify.hasPendingCallAction === "function" && window.KCNativeNotify.hasPendingCallAction()));
  if (_callFastBoot) {
    setTimeout(function() { kcFetchCatalogPart("core", false); }, 1800);
    setTimeout(function() { kcFetchCatalogPart("extra", false); }, 3200);
  } else {
    // ALWAYS hit 50ms Cloudflare Edge Cache first (never block cold boot on slow ?fresh=1 Firestore scan!)
    kcFetchCatalogPart("core", false);
    setTimeout(function() { kcFetchCatalogPart("extra", false); }, 900);
  }
  // [v72 Zero-Quota-Burn Boot Fallback] NEVER race full Firestore reads against a healthy 4G Edge/KV Catalog fetch!
  // Only fall back to direct Firestore at 7.5s if Edge/KV genuinely failed AND local cache has 0 poems!
  setTimeout(function() {
    var hasAnyPoemsNow = !!(window.state && Array.isArray(state.poems) && state.poems.length > 0);
    var edgeLoadedOk = !!(window.__kcCloudCollectionsLoaded && window.__kcCloudCollectionsLoaded.poems);
    if (!edgeLoadedOk && !hasAnyPoemsNow) {
      kcOneShotCollection("poems", "poems", "createdAt");
      kcOneShotCollection("poets", "poets", "name");
      kcOneShotCollection("admins", "admins", "order");
    }
    if (typeof window.kcFlushPendingCloudWritesNow === "function") window.kcFlushPendingCloudWritesNow(false);
    if (state.currentUser && state.currentUser.email && typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
      window.kcFetchMyPoemsDirectlyFromFirestore(state.currentUser.email);
    }
  }, 7500);

  // Instant Real-Time Live Broadcast Detector (matches 0 docs when idle -> ~0 reads, 0ms live banner!)
  window.__KC_GLOBAL_UNSUBS__ = window.__KC_GLOBAL_UNSUBS__ || [];
  var _unsubLiveVideos = rootRef.doc("videos").collection("items").where("isLive", "==", true).onSnapshot(function(snap) {
    try {
      var liveIds = {};
      var liveArr = [];
      snap.forEach(function(d) {
        var obj = Object.assign({ id: d.id }, d.data() || {});
        liveIds[obj.id] = true;
        liveArr.push(obj);
      });
      var curVids = Array.isArray(state.videos) ? state.videos.slice() : [];
      var filtered = curVids.filter(function(v) {
        if (!v) return false;
        if (liveIds[v.id]) return false;
        if (v.isLive) v.isLive = false;
        return true;
      });
      state.videos = liveArr.concat(filtered);
      if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
      if (state.activeTab === "manch" && state.manchSub === "videos" && typeof renderVideosPane === "function") {
        renderVideosPane();
      }
    } catch (e) {}
  }, function() {});
  window.__KC_GLOBAL_UNSUBS__.push(_unsubLiveVideos);

  var _unsubNotifications = rootRef.doc("notifications").collection("items")
    .orderBy("createdAt", "desc")
    .limit(35)
    .onSnapshot(function(snap) {
      if (!snap.empty) {
        var list = [];
        snap.forEach(function(d) { list.push(Object.assign({ id: d.id }, d.data() || {})); });
        list.sort(function(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
        var fp = window.kcCollectionFingerprint(list);
        state.notifications = list;
        saveLocalCache();
        if (_kcColFingerprints.notifications !== fp) {
          _kcColFingerprints.notifications = fp;
          kcScheduleSilentBgSync("notifications");
        }
        var nowMs = Date.now();
        snap.docChanges().forEach(function(chg) {
          if (chg.type === "added") {
            var nd = Object.assign({ id: chg.doc.id }, chg.doc.data() || {});
            if (nd.createdAt && (nowMs - Number(nd.createdAt) < 120000)) {
              triggerDeviceSystemNotification(nd);
            }
          }
        });
      }
    }, function() {});
  window.__KC_GLOBAL_UNSUBS__.push(_unsubNotifications);
}

function seedInitialCloudData() {
  if (!db || seededOnce) return;
  seededOnce = true;
  try {
    var batch = db.batch();
    var rootRef = db.collection(ROOT_COL);
    batch.set(rootRef.doc("settings"), state.settings);
    batch.set(rootRef.doc("competition"), state.competition);
    state.poems.forEach(function(p) { batch.set(rootRef.doc("poems").collection("items").doc(p.id), p); });
    state.poets.forEach(function(p) { batch.set(rootRef.doc("poets").collection("items").doc(p.id), p); });
    state.admins.forEach(function(a, idx) { batch.set(rootRef.doc("admins").collection("items").doc(a.id), Object.assign({}, a, { order: idx + 1 })); });
    state.events.forEach(function(e) { batch.set(rootRef.doc("events").collection("items").doc(e.id), e); });
    state.videos.forEach(function(v) { batch.set(rootRef.doc("videos").collection("items").doc(v.id), v); });
    state.ebooks.forEach(function(b) { batch.set(rootRef.doc("ebooks").collection("items").doc(b.id), b); });
    batch.commit().catch(function() {});
  } catch (e) {}
}

var KC_RETRY_QUEUE_KEY = "kc_cloud_retry_queue_v1";
window.__KC_RECENT_LOCAL_SAVES__ = window.__KC_RECENT_LOCAL_SAVES__ || {};

function kcReadRetryQueue() {
  try {
    var raw = localStorage.getItem(KC_RETRY_QUEUE_KEY) || "[]";
    var arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function kcWriteRetryQueue(arr) {
  try {
    localStorage.setItem(KC_RETRY_QUEUE_KEY, JSON.stringify((arr || []).slice(-35)));
  } catch (e) {}
}

function kcEnqueueFailedCloudSave(section, id, safeData) {
  try {
    if (!section || !id || !safeData) return;
    if (section !== "poems" && section !== "pending_poems" && section !== "poets" && section !== "admins" && section !== "comments" && section !== "messages" && section !== "videos" && section !== "ebooks" && section !== "events") return;
    var q = kcReadRetryQueue().filter(function(x) { return !(x && x.section === section && x.id === id); });
    q.push({ section: section, id: id, data: safeData, ts: Date.now() });
    kcWriteRetryQueue(q);
  } catch (e) {}
}

function kcRemoveFromRetryQueue(section, id) {
  try {
    var q = kcReadRetryQueue();
    var next = q.filter(function(x) { return !(x && x.section === section && x.id === id); });
    if (next.length !== q.length) kcWriteRetryQueue(next);
  } catch (e) {}
}

window.kcGetPendingCloudSyncCount = function(sectionFilter) {
  var q = kcReadRetryQueue();
  if (!sectionFilter) return q.length;
  return q.filter(function(x) { return x && x.section === sectionFilter; }).length;
};

var _kcFlushingRetryQ = false;
var _kcFlushStartedAt = 0;
window.kcClearStuckRetryQueue = function() {
  var q = kcReadRetryQueue();
  if (!q.length) { if (typeof showToast === "function") showToast("कतार पहले से खाली है ✓"); return; }
  var doClr = function() {
    kcWriteRetryQueue([]);
    if (typeof showToast === "function") showToast("🧹 पुरानी अटकी सिंक कतार साफ़ कर दी गई ✓");
    if (typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
    if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
  };
  if (typeof window.kcConfirmAction === "function") {
    window.kcConfirmAction("🧹 सिंक कतार साफ़ करें", "यदि आपकी रचनाएँ पहले से प्रकाशित दिख रही हैं और पुराना अटका सिंक बार-बार दिख रहा है, तो इस स्थानीय कतार (" + q.length + ") को हटा दें।", "हाँ, साफ़ करें", doClr);
  } else {
    doClr();
  }
};

window.kcFlushPendingCloudWritesNow = function(showFeedback) {
  if (_kcFlushingRetryQ && (Date.now() - _kcFlushStartedAt) < 25000) {
    if (showFeedback && typeof showToast === "function") showToast("⏳ क्लाउड सिंक पहले से चल रहा है, कृपया 2 सेकंड रुकें…");
    return Promise.resolve(0);
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    if (showFeedback && typeof showToast === "function") showToast("⚠️ इंटरनेट बंद है — ऑनलाइन होते ही सिंक स्वतः चलेगा");
    return Promise.resolve(0);
  }
  var nowF = Date.now();
  var rawQ = kcReadRetryQueue();
  // Auto-prune invalid or >14-day-old dead queue entries
  var q = rawQ.filter(function(x) {
    return x && x.section && x.id && x.data && typeof x.data === "object" && (!x.ts || (nowF - Number(x.ts)) < 14 * 86400000);
  });
  if (q.length !== rawQ.length) kcWriteRetryQueue(q);
  if (!q.length) {
    if (showFeedback && typeof showToast === "function") showToast("✅ सभी प्रविष्टियाँ पहले से क्लाउड पर सिंक हैं ✓");
    if (typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
    return Promise.resolve(0);
  }
  _kcFlushingRetryQ = true;
  _kcFlushStartedAt = nowF;
  if (showFeedback && typeof showToast === "function") {
    showToast("⏳ " + q.length + " लंबित प्रविष्टि क्लाउड पर सिंक हो रही हैं…");
  }
  var synced = 0;
  var failed = 0;
  var chain = Promise.resolve();
  q.slice().forEach(function(item) {
    chain = chain.then(function() {
      return cloudSaveDoc(item.section, item.id, item.data).then(function(ok) {
        if (ok) {
          synced++;
        } else {
          failed++;
          var curQ = kcReadRetryQueue();
          curQ.forEach(function(x) { if (x && x.section === item.section && x.id === item.id) x.fails = (Number(x.fails || 0) + 1); });
          kcWriteRetryQueue(curQ);
        }
      }).catch(function() { failed++; });
    });
  });
  return chain.then(function() {
    _kcFlushingRetryQ = false;
    var rem = kcReadRetryQueue().length;
    if (showFeedback && typeof showToast === "function") {
      if (synced > 0 && rem === 0) {
        showToast("✅ सभी " + synced + " लंबित प्रविष्टियाँ क्लाउड पर सुरक्षित सिंक हो गईं ✨");
      } else if (synced > 0 && rem > 0) {
        showToast("☁️ " + synced + " सिंक हुईं • " + rem + " अभी लंबित हैं (पुनः प्रयास या कतार साफ़ करें)");
      } else {
        showToast("⚠️ " + rem + " प्रविष्टि सिंक नहीं हो सकीं — यदि आपकी रचनाएँ पहले से दिख रही हैं तो ‘कतार साफ़ करें’ दबाएँ");
      }
    }
    if (typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
    if (synced > 0 && typeof renderAll === "function") {
      try { renderAll(); } catch (e) {}
    }
    return synced;
  }).catch(function() {
    _kcFlushingRetryQ = false;
    if (showFeedback && typeof showToast === "function") showToast("⚠️ सिंक प्रयास अधूरा रहा — कृपया पुनः प्रयास करें");
    if (typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
    return synced;
  });
};

window.addEventListener("online", function() {
  setTimeout(function() { window.kcFlushPendingCloudWritesNow(true); }, 1200);
});

function kcPrepareSafeFirestoreDoc(section, data) {
  var safeData = data;
  try {
    if (data && typeof data === "object") {
      safeData = JSON.parse(JSON.stringify(data));
    }
  } catch (e) { safeData = data; }
  if (!safeData || typeof safeData !== "object") return safeData;

  if (section === "poems" || section === "pending_poems") {
    // 1. NEVER bloat Firestore with auto-generated base64 covers!
    if (!safeData.isCustomUploadedCover && !safeData.customCover && typeof safeData.bhavImage === "string" && safeData.bhavImage.indexOf("data:image") === 0) {
      safeData.bhavImage = "";
    }
    // 2. NEVER store TWO duplicate base64 copies (customCover + bhavImage) which easily exceed Firestore's 1MB doc limit!
    if (typeof safeData.customCover === "string" && safeData.customCover.indexOf("data:image") === 0 && safeData.bhavImage === safeData.customCover) {
      safeData.bhavImage = "";
    }
    // 3. Hard 820KB Firestore doc-size shield: guarantee poem text ALWAYS reaches Firestore even if an oversized image was attached!
    try {
      if (JSON.stringify(safeData).length > 820000) {
        if (typeof safeData.bhavImage === "string" && safeData.bhavImage.indexOf("data:image") === 0) safeData.bhavImage = "";
        if (JSON.stringify(safeData).length > 820000 && typeof safeData.customCover === "string" && safeData.customCover.indexOf("data:image") === 0) {
          safeData.customCover = "";
          safeData.isCustomUploadedCover = false;
        }
      }
    } catch (e) {}
  }
  if (section === "poets" || section === "admins") {
    if (!safeData.photo && !safeData._photoExplicitlyCleared) {
      delete safeData.photo;
    }
  }
  if (section === "social_users") {
    if (!safeData.fcmToken || String(safeData.fcmToken).length < 15) {
      delete safeData.fcmToken;
      delete safeData.fcmUpdatedAt;
    }
  }
  return safeData;
}

window.kcGetPermanentCoverUrl = function(poem) {
  if (!poem) return "";
  var cands = [poem.customCover, poem.aiBhavImage, poem.bhavImage];
  for (var i = 0; i < cands.length; i++) {
    var s = String(cands[i] || "").trim();
    if (!s || s.indexOf("blob:") === 0 || s.indexOf("data:image/svg+xml") === 0) continue;
    if (s.indexOf("https://") === 0 || s.indexOf("http://") === 0) return s;
  }
  for (var j = 0; j < cands.length; j++) {
    var d = String(cands[j] || "").trim();
    if (d.indexOf("data:image/") === 0 && d.indexOf("data:image/svg+xml") !== 0 && (j === 0 || poem.isCustomUploadedCover || poem.coverLocked)) return d;
  }
  return "";
};

function kcTryAdminWorkerSaveDoc(section, id, safeData) {
  try {
    if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return Promise.resolve(false);
    var isAdm = (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin());
    var myEm = String((auth.currentUser && auth.currentUser.email) || (window.state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
    var docEm = String((safeData && (section === "social_users" ? (safeData.email || safeData.ownerEmail) : (section === "follows" ? (safeData.followerEmail || safeData.ownerEmail) : (section === "messages" ? (safeData.senderEmail || safeData.ownerEmail || safeData.email) : (safeData.ownerEmail || safeData.email || safeData.authorEmail))))) || "").toLowerCase().trim();
    var memberAllowed = (section === "poems" || section === "poets" || section === "pending_poems" || section === "pending_poets" || section === "social_users" || section === "comments" || section === "messages" || section === "videos" || section === "follows");
    var myProfW = (myEm && typeof getPoetByEmail === "function") ? getPoetByEmail(myEm) : null;
    var profPrimEmW = String((myProfW && myProfW.ownerEmail) || "").toLowerCase().trim();
    var linkedOwnOk = !!(myEm && ((safeData && Array.isArray(safeData.linkedEmails) && safeData.linkedEmails.some(function(x) { return String(x || "").toLowerCase().trim() === myEm; })) || (docEm && profPrimEmW && docEm === profPrimEmW)));
    var route = isAdm ? "/admin/save-doc" : ((memberAllowed && myEm && (docEm === myEm || linkedOwnOk)) ? "/member/save-doc" : "");
    if (!route) return Promise.resolve(false);
    var base = (typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    var sendWithTok = function(forceRefresh) {
      return auth.currentUser.getIdToken(!!forceRefresh).then(function(idTok) {
        if (!idTok) return { ok: false, status: 401 };
        return fetch(base + route, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idTok },
          body: JSON.stringify({ section: section, id: id, data: safeData, idToken: idTok })
        }).then(function(r) {
          return r.json().catch(function() { return null; }).then(function(j) {
            return { ok: !!(r.ok && j && j.ok), status: r.status };
          });
        }).catch(function() { return { ok: false, status: 0 }; });
      }).catch(function() { return { ok: false, status: 0 }; });
    };
    return sendWithTok(false).then(function(res1) {
      if (res1 && res1.ok) return true;
      if (res1 && (res1.status === 401 || res1.status === 403)) {
        return sendWithTok(true).then(function(res2) { return !!(res2 && res2.ok); });
      }
      return false;
    });
  } catch (e) { return Promise.resolve(false); }
}

window.kcTryDeleteOwnPendingViaWorker = function(section, id) {
  try {
    if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return Promise.resolve(false);
    var base = (typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    var sendDelP = function(forceRef) {
      return auth.currentUser.getIdToken(!!forceRef).then(function(idTok) {
        if (!idTok) return { ok: false, status: 401 };
        return fetch(base + "/member/delete-pending", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idTok },
          body: JSON.stringify({ section: section, id: id, idToken: idTok })
        }).then(function(r) { return { ok: r.ok, status: r.status }; }).catch(function() { return { ok: false, status: 0 }; });
      }).catch(function() { return { ok: false, status: 0 }; });
    };
    return sendDelP(false).then(function(res1) {
      if (res1 && res1.ok) return true;
      if (res1 && (res1.status === 401 || res1.status === 403)) return sendDelP(true).then(function(res2) { return !!(res2 && res2.ok); });
      return false;
    });
  } catch (e) { return Promise.resolve(false); }
};

function cloudSaveDoc(section, id, data) {
  saveLocalCache(section === "poems" || section === "pending_poems" || section === "poets" || section === "videos");
  var safeData = kcPrepareSafeFirestoreDoc(section, data);
  // Strip any accidental ephemeral blob: URL before writing to Firestore!
  if (safeData && typeof safeData === "object") {
    ["customCover", "aiBhavImage", "bhavImage"].forEach(function(ck) {
      if (typeof safeData[ck] === "string" && safeData[ck].indexOf("blob:") === 0) safeData[ck] = "";
    });
  }
  try {
    if (section === "poems" || section === "poets" || section === "pending_poems" || section === "videos") {
      var mapKey = section === "pending_poems" ? "pendingPoems" : section;
      if (!window.__KC_RECENT_LOCAL_SAVES__[mapKey]) window.__KC_RECENT_LOCAL_SAVES__[mapKey] = {};
      window.__KC_RECENT_LOCAL_SAVES__[mapKey][id] = { doc: safeData, savedAt: Date.now() };
    }
  } catch (e) {}
  if (!db) {
    return kcTryAdminWorkerSaveDoc(section, id, safeData).then(function(okW) {
      if (!okW) kcEnqueueFailedCloudSave(section, id, safeData);
      return okW;
    });
  }
  var rootRef = db.collection(ROOT_COL);
  var writeP = (section === "settings" || section === "competition")
    ? rootRef.doc(section).set(safeData, { merge: true })
    : ((section === "poets" || section === "admins" || section === "social_users" || section === "fcm_tokens")
        ? rootRef.doc(section).collection("items").doc(id).set(safeData, { merge: true })
        : rootRef.doc(section).collection("items").doc(id).set(safeData));

  // Hard 6-second timeout guard so stalled mobile WebChannel NEVER freezes any Save/Update button!
  var racedP = new Promise(function(resolve, reject) {
    var done = false;
    var tmr = setTimeout(function() {
      if (!done) { done = true; reject(new Error("firestore_write_timeout")); }
    }, 6000);
    writeP.then(function() {
      if (!done) { done = true; clearTimeout(tmr); resolve(true); }
    }).catch(function(err) {
      if (!done) { done = true; clearTimeout(tmr); reject(err); }
    });
  });

  return racedP.then(function() {
    cloudStatus = "live";
    updateSyncUI();
    kcRemoveFromRetryQueue(section, id);
    if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog(section);
    return true;
  }).catch(function(err) {
    console.warn("cloudSaveDoc primary failed, trying verified admin worker fallback:", section, id, err);
    return kcTryAdminWorkerSaveDoc(section, id, safeData).then(function(okW) {
      if (okW) {
        cloudStatus = "live";
        updateSyncUI();
        kcRemoveFromRetryQueue(section, id);
        if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog(section);
        return true;
      }
      kcEnqueueFailedCloudSave(section, id, safeData);
      return false;
    });
  });
}

function kcTryAdminWorkerDeleteDoc(section, id) {
  try {
    if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return Promise.resolve(false);
    if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) return Promise.resolve(false);
    var base = (typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    var sendDel = function(forceRef) {
      return auth.currentUser.getIdToken(!!forceRef).then(function(tok) {
        if (!tok) return { ok: false, status: 401 };
        return fetch(base + "/admin/delete-doc", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
          body: JSON.stringify({ section: section, id: id, idToken: tok })
        }).then(function(r) {
          return r.json().catch(function() { return null; }).then(function(j) { return { ok: !!(r.ok && j && j.ok), status: r.status }; });
        }).catch(function() { return { ok: false, status: 0 }; });
      }).catch(function() { return { ok: false, status: 0 }; });
    };
    return sendDel(false).then(function(res1) {
      if (res1 && res1.ok) return true;
      if (res1 && (res1.status === 401 || res1.status === 403)) return sendDel(true).then(function(res2) { return !!(res2 && res2.ok); });
      return false;
    });
  } catch (e) { return Promise.resolve(false); }
}

function cloudDeleteDoc(section, id) {
  saveLocalCache();
  if (!db) return kcTryAdminWorkerDeleteDoc(section, id);
  var delP = new Promise(function(resolve, reject) {
    var done = false;
    var tmr = setTimeout(function() { if (!done) { done = true; reject(new Error("firestore_delete_timeout")); } }, 6000);
    db.collection(ROOT_COL).doc(section).collection("items").doc(id).delete().then(function() {
      if (!done) { done = true; clearTimeout(tmr); resolve(true); }
    }).catch(function(err) {
      if (!done) { done = true; clearTimeout(tmr); reject(err); }
    });
  });
  return delP.then(function() {
    if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog(section);
    return true;
  }).catch(function() {
    return kcTryAdminWorkerDeleteDoc(section, id);
  });
}

var chaupalSwRegistration = null;
var kcFcmMessaging = null;
var kcDeferredInstallPrompt = null;
var kcBgKeepAliveEnabled = false;
var _kcSilentAudioCtx = null;
var _kcWakeLockSentinel = null;
var _kcCallNotifPulseTimer = null;
var _notifiedAlertIds = {};

function triggerDeviceSystemNotification(notifItem) {
  if (!notifItem || !notifItem.id) return;
  if (_notifiedAlertIds[notifItem.id]) return;
  if (state.readNotifIds && state.readNotifIds.indexOf(notifItem.id) !== -1) return;
  var myEmail = (state.currentUser && state.currentUser.email || "").toLowerCase().trim();
  var tgt = (notifItem.targetEmail || "").toLowerCase().trim();
  if (tgt && (!myEmail || tgt !== myEmail)) return;
  if (!tgt && !myEmail) return;
  _notifiedAlertIds[notifItem.id] = true;

  try {
    if (navigator.vibrate) navigator.vibrate([220, 100, 220]);
  } catch (e) {}

  var titleTxt = notifItem.title || "काव्य चौपाल";
  var opts = {
    body: notifItem.body || "काव्य चौपाल पर नई सूचना प्राप्त हुई है।",
    tag: "kc_notif_" + notifItem.id,
    renotify: true,
    requireInteraction: (notifItem.type === "approval" || notifItem.type === "reply" || notifItem.type === "poem"),
    data: { notifId: notifItem.id, targetId: notifItem.targetId || "", type: notifItem.type || "info" }
  };
  if (state.settings && state.settings.logo) {
    opts.icon = state.settings.logo;
    opts.badge = state.settings.logo;
  }

  var showSys = function() {
    if (chaupalSwRegistration && chaupalSwRegistration.showNotification) {
      chaupalSwRegistration.showNotification(titleTxt, opts).catch(function() {
        try {
          var n1 = new Notification(titleTxt, opts);
          n1.onclick = function() { try { window.focus(); handleNotifClick(notifItem.id); } catch (e) {} n1.close(); };
        } catch (e2) {}
      });
    } else if ("Notification" in window) {
      try {
        var n2 = new Notification(titleTxt, opts);
        n2.onclick = function() { try { window.focus(); handleNotifClick(notifItem.id); } catch (e) {} n2.close(); };
      } catch (e3) {}
    }
  };

  try {
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        showSys();
      } else if (Notification.permission === "default") {
        Notification.requestPermission().then(function(perm) {
          if (perm === "granted") showSys();
        }).catch(function() {});
      }
    }
  } catch (e) {}
}

function enableDevicePushNotifications() {
  if (!("Notification" in window)) {
    showToast("आपके ब्राउज़र में सिस्टम नोटिफिकेशन समर्थित नहीं है");
    return;
  }
  Notification.requestPermission().then(function(perm) {
    if (perm === "granted") {
      showToast("फ़ोन नोटिफिकेशन अनुमति चालू हो गई है 🔔✓");
      triggerDeviceSystemNotification({
        id: "test_" + Date.now(),
        title: "काव्य चौपाल सूचनाएँ सक्रिय 🔔",
        body: "अब रचना स्वीकृति, कॉल और संदेश की सूचना सीधे आपके फ़ोन पर आएगी।",
        type: "info",
        targetEmail: (state.currentUser && state.currentUser.email) || ""
      });
    } else {
      showToast("फ़ोन अलर्ट व ईमेल अलर्ट सक्रिय हैं 🔔✉️");
    }
    renderTopAccountBar();
    var nm = document.getElementById("notif-modal");
    if (nm && nm.classList.contains("open")) renderNotificationsModal();
  }).catch(function() {});
}

function queueEmailAlertInCloud(recipientEmail, subjectText, bodyText, refId) {
  var toEm = (recipientEmail || "").toLowerCase().trim();
  if (!toEm || toEm.indexOf("@") === -1) return;
  var appNm = (state.settings && state.settings.appName) || "काव्य चौपाल";
  var mailDoc = {
    to: toEm,
    message: {
      subject: appNm + " — " + (subjectText || "नई सूचना"),
      text: (bodyText || "") + "\n\n— " + appNm,
      html: "<div style=\"font-family:sans-serif; padding:16px; border:1px solid #C6922C; border-radius:12px;\">" +
              "<h3 style=\"color:#7B1620; margin:0 0 8px;\">" + esc(subjectText || "नई सूचना") + "</h3>" +
              "<p style=\"margin:0 0 12px; line-height:1.6;\">" + esc(bodyText || "").replace(/\n/g, "<br>") + "</p>" +
              "<div style=\"font-size:12px; color:#6C5547;\">— " + esc(appNm) + "</div>" +
            "</div>"
    },
    meta: { refId: refId || "", createdAt: Date.now(), source: "kavya_chaupal_app" }
  };
  try {
    localStorage.setItem("kc_last_mail_alert", JSON.stringify({ to: toEm, subject: mailDoc.message.subject, at: Date.now() }));
  } catch (e) {}
  // [v86 Zero-Bloat Spark Shield] Dead `mail/` Firestore collection writes retired (no Blaze Trigger-Email extension); FCM v1 push handles all live alerts.
}

function kcResolvePoemOwnerEmail(poemObj) {
  if (!poemObj) return "";
  var em = String(poemObj.ownerEmail || poemObj.email || "").toLowerCase().trim();
  if (em) return em;
  if (poemObj.poet && typeof getAllPoetObjects === "function") {
    var normFn = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(s) { return String(s || "").trim().toLowerCase(); };
    var pKey = normFn(poemObj.poet);
    var pt = getAllPoetObjects().find(function(x) { return x && normFn(x.name) === pKey && (x.ownerEmail || x.email); });
    if (pt) return String(pt.ownerEmail || pt.email || "").toLowerCase().trim();
  }
  return "";
}
window.kcResolvePoemOwnerEmail = kcResolvePoemOwnerEmail;

function pushNotification(title, body, type, targetId, targetEmail) {
  var id = "notif_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var normTarget = (targetEmail || "").toLowerCase().trim();
  var senderEm = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
  // Never send a targeted notification to yourself (except missed_call local log)
  if (normTarget && senderEm && normTarget === senderEm && type !== "missed_call") return;
  var item = {
    id: id,
    title: title,
    body: body,
    type: type || "info",
    targetId: targetId || "",
    targetEmail: normTarget,
    excludeEmail: normTarget ? "" : senderEm,
    createdAt: Date.now()
  };
  state.notifications.unshift(item);
  if (state.notifications.length > 40) state.notifications = state.notifications.slice(0, 40);
  cloudSaveDoc("notifications", id, item);
  triggerDeviceSystemNotification(item);
  if (typeof window.kcSendFreePush === "function") {
    var senderEm = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
    window.kcSendFreePush({
      type: type || "info",
      title: title || "काव्य चौपाल 🪔",
      body: (body || "").slice(0, 180),
      targetId: targetId || id,
      targetEmails: normTarget ? [normTarget] : [],
      broadcastAll: !normTarget,
      excludeEmail: senderEm
    });
  }

  // Dispatch direct email alert to target member or admin
  var emailRecipient = normTarget || ((state.settings && state.settings.adminEmail) ? state.settings.adminEmail.toLowerCase().trim() : "");
  if (emailRecipient) {
    queueEmailAlertInCloud(emailRecipient, title, body, id);
  }
}

/* ================= AI AUTO BHAV IMAGE GENERATOR (ON POEM PUBLISH) ================= */
function detectPoemMood(content, explicitMood) {
  if (explicitMood && MOOD_OPTIONS.some(function(m) { return m.id === explicitMood; })) return explicitMood;
  var txt = String(content || "");
  if (/अम्मा|माँ|मां|मैया|ममता|आँचल|मातृत्व/.test(txt)) return "माँ, ममता व मातृत्व";
  if (/पिता|बाबूजी|बेटी|बिटिया|कन्या|परिवार/.test(txt)) return "पिता, बेटी व परिवार";
  if (/राम(?![ा-ौँ-ःa-zA-Z\u0900-\u097F])|श्रीराम|अयोध्या|सीता|जानकी/.test(txt)) return "श्री राम-सीता भक्ति";
  if (/कृष्ण|कान्हा|राधा|मुरली|वृंदावन|श्याम/.test(txt)) return "श्री कृष्ण-राधा भक्ति";
  if (/शिव|महादेव|भोले|हनुमान|बजरंग|दुर्गा|भवानी|काली/.test(txt)) return "शिव, हनुमान व शक्ति भक्ति";
  if (/सरस्वती|शारदा|वीणा|लक्ष्मी|गणेश|गणपति/.test(txt)) return "सरस्वती, लक्ष्मी व गणेश वन्दना";
  if (/प्रभु|ईश्वर|भक्ति|वंदना|मंदिर|आरती|गंगा|नमन/.test(txt)) return "भक्ति व आध्यात्म";
  if (/देश|भारत|तिरंगा|शहीद|सैनिक|वतन|मातृभूमि|वीर|रण/.test(txt)) return "देशभक्ति व शौर्य";
  if (/सत्ता|सिंहासन|क्रान्ति|क्रांति|विद्रोह|मशाल|जनता/.test(txt)) return "सत्ता से प्रश्न व क्रान्ति";
  if (/किसान|कृषक|रिक्श|मजदूर|मज़दूर|कुम्हार|श्रमिक/.test(txt)) return "किसान, श्रमिक व कर्मयोगी";
  if (/नारी|स्त्री|घूँघट|लज्जा|स्वाभिमान/.test(txt)) return "नारी संवेदना व सम्मान";
  if (/सावन|बारिश|वर्षा|मेघ|बादल|वसन्त|वसंत/.test(txt)) return "सावन, वर्षा व वसन्त";
  if (/होली|दीपावली|दिवाली|छठ|उत्सव|पर्व|त्योहार/.test(txt)) return "भारतीय पर्व व लोक-उत्सव";
  if (/ग़ज़ल|चाँद|चांदनी|महफ़िल|रात|सितार|शमा/.test(txt)) return "ग़ज़ल, रात्रि व चाँदनी";
  if (/विरह|तन्हाई|तन्हा|बिछड़|सूना|सन्नाट|याद/.test(txt)) return "विरह, तन्हाई व स्मृति";
  if (/प्रेम|प्रिय|प्रणय|हृदय|नेह|चाहत|प्रीत|साँझ|मिलन/.test(txt)) return "प्रेम व श्रृंगार";
  if (/आँसू|दर्द|पीड़ा|दुख|करुण|अश्रु/.test(txt)) return "करुणा व संवेदना";
  if (/फूल|नदी|प्रकृति|पेड़|गाँव|हिमालय|खेत/.test(txt)) return "प्रकृति व ऋतु";
  if (/हँसी|व्यंग्य|ठहाका|चुटकी|कटाक्ष/.test(txt)) return "हास्य व व्यंग्य";
  if (/बच्चों|बचपन|तितली|चंदा|नन्हे|खिलौना|बाल/.test(txt)) return "बाल साहित्य";
  return "प्रेरणा व दर्शन";
}

function renderAdaptiveRoyalPosterToCanvas(canvas, opts) {
  if (!canvas) return "";
  var ctx = canvas.getContext("2d");
  var W = 1080, H = 1080;
  var appName = (state.settings && state.settings.appName) || "काव्य चौपाल";
  var genre = (opts.genre || "काव्य").trim();
  var moodId = opts.moodId || detectPoemMood(opts.content || "", "");
  var mObj = MOOD_OPTIONS.find(function(m) { return m.id === moodId; }) || MOOD_OPTIONS[4];
  var title = (opts.title || "").trim();
  var poet = (opts.poet || "काव्य चौपाल").trim();

  var bg1 = opts.bg1 || mObj.pal1;
  var bg2 = opts.bg2 || mObj.pal2;
  var accent = opts.accent || mObj.accent || "#F7DC8B";
  var textColor = opts.textColor || mObj.text || "#FFF9EC";
  var isLight = !!opts.isLight;

  // 1. Rich Royal Radial + Linear Background
  var grad = ctx.createRadialGradient(W * 0.5, H * 0.34, 80, W * 0.5, H * 0.5, 820);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Warm ambient corner glow
  var glow = ctx.createRadialGradient(W * 0.5, H * 0.52, 40, W * 0.5, H * 0.52, 460);
  glow.addColorStop(0, isLight ? "rgba(198, 146, 44, 0.14)" : "rgba(247, 220, 139, 0.11)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative lotus / mandala rings
  ctx.save();
  ctx.strokeStyle = isLight ? "rgba(123, 22, 32, 0.08)" : "rgba(247, 220, 139, 0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(W / 2, H * 0.52, 390, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(W / 2, H * 0.52, 305, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // 2. Royal Outer & Inner Frames + Ornamental Corner Flourishes
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.strokeStyle = isLight ? "rgba(123, 22, 32, 0.32)" : "rgba(247, 220, 139, 0.42)";
  ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, W - 100, H - 100);

  // Corner diamonds
  var corners = [[50, 50], [W - 50, 50], [50, H - 50], [W - 50, H - 50]];
  ctx.fillStyle = accent;
  corners.forEach(function(pt) {
    ctx.save();
    ctx.translate(pt[0], pt[1]);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
  });

  // 3. Top Branding Header (काव्य चौपाल + Genre/Mood Pill)
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = accent;
  ctx.font = "700 46px 'Yatra One', serif";
  ctx.fillText(appName, W / 2, 118);

  var pillText = "✦  " + genre + "  •  " + moodId + "  ✦";
  ctx.font = "600 23px 'Noto Sans Devanagari', sans-serif";
  var pillW = Math.min(W - 180, ctx.measureText(pillText).width + 52);
  var pillX = (W - pillW) / 2;
  var pillY = 138;
  ctx.fillStyle = isLight ? "rgba(123, 22, 32, 0.08)" : "rgba(255, 248, 234, 0.10)";
  ctx.strokeStyle = isLight ? "rgba(123, 22, 32, 0.35)" : "rgba(247, 220, 139, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(pillX, pillY, pillW, 42, 21);
  } else {
    ctx.rect(pillX, pillY, pillW, 42);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isLight ? "#7B1620" : "#FCE49C";
  ctx.fillText(pillText, W / 2, pillY + 28);

  // Optional Poem Title just above the inner verse card
  var cardTopY = 205;
  if (title && title !== genre) {
    ctx.fillStyle = accent;
    ctx.font = "700 32px 'Yatra One', serif";
    var dispTitle = title.length > 34 ? (title.slice(0, 33) + "…") : title;
    ctx.fillText("“" + dispTitle + "”", W / 2, 226);
    cardTopY = 248;
  }

  // 4. Prepare & Wrap Lines Intelligently Based on Length & Line Count
  var rawLines = String(opts.content || "")
    .split("\n")
    .map(function(l) { return l.trim(); })
    .filter(function(l) { return l && l.indexOf("--") !== 0; });

  // For multi-stanza ghazals/poems, select up to 6 lines (or user-provided custom lines up to 8)
  var maxAllowedLines = opts.maxLines || 6;
  var chosenLines = rawLines.slice(0, maxAllowedLines);
  if (!chosenLines.length) chosenLines = ["शब्द जहाँ संवाद बनें, और भाव जहाँ उत्सव…"];

  // Dynamically calibrate fontSize & lineHeight to fit the inner glass card gracefully with generous padding
  var cardBottomY = H - 175;
  var cardH = cardBottomY - cardTopY;
  var cardX = 86;
  var cardW = W - 172;
  var innerMaxTextW = cardW - 84;

  var fontSize = chosenLines.length <= 2 ? 44 : (chosenLines.length <= 4 ? 39 : (chosenLines.length <= 6 ? 34 : 30));
  var wrappedLines = [];

  while (fontSize >= 20) {
    ctx.font = "600 " + fontSize + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
    var allFitSingle = true;
    for (var fi = 0; fi < chosenLines.length; fi++) {
      if (ctx.measureText(chosenLines[fi]).width > innerMaxTextW) { allFitSingle = false; break; }
    }
    var lineHeightTest = Math.round(fontSize * 1.64);
    if (allFitSingle && (chosenLines.length * lineHeightTest) <= (cardH - 76)) {
      wrappedLines = chosenLines.slice();
      break;
    }
    fontSize -= 1.5;
  }
  if (!wrappedLines.length) {
    fontSize = Math.max(20, fontSize);
    ctx.font = "600 " + fontSize + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
    wrappedLines = chosenLines.slice();
  }

  // 5. Draw Glassmorphic Inner Verse Panel (just like the Spotlight quote card!)
  ctx.save();
  ctx.fillStyle = isLight ? "rgba(255, 253, 247, 0.72)" : "rgba(255, 249, 232, 0.08)";
  ctx.strokeStyle = isLight ? "rgba(198, 146, 44, 0.55)" : "rgba(247, 220, 139, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(cardX, cardTopY, cardW, cardH, 26);
  } else {
    ctx.rect(cardX, cardTopY, cardW, cardH);
  }
  ctx.fill();
  ctx.stroke();

  // Left vertical royal accent bar inside the verse panel
  ctx.fillStyle = accent;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(cardX + 18, cardTopY + 28, 6, cardH - 56, 3);
  } else {
    ctx.rect(cardX + 18, cardTopY + 28, 6, cardH - 56);
  }
  ctx.fill();
  ctx.restore();

  // 6. Render Poem / Ghazal Lines Vertically Centered Inside the Panel
  var lineHeightFinal = Math.round(fontSize * 1.62);
  var totalH = wrappedLines.length * lineHeightFinal;
  var firstBaselineY = cardTopY + Math.round((cardH - totalH) / 2) + Math.round(fontSize * 0.85);

  ctx.textAlign = "center";
  ctx.fillStyle = textColor;
  ctx.font = "600 " + fontSize + "px 'Noto Serif Devanagari', serif";

  wrappedLines.forEach(function(ln, idx) {
    var displayLine = ln;
    if (idx === 0 && wrappedLines.length > 1) displayLine = "“" + displayLine;
    else if (idx === 0 && wrappedLines.length === 1) displayLine = "“" + displayLine + "”";
    else if (idx === wrappedLines.length - 1) displayLine = displayLine + "”";
    ctx.fillText(displayLine, W / 2 + 4, firstBaselineY + idx * lineHeightFinal);
  });

  // 7. Bottom Ornamental Divider & Poet Signature
  var divY = H - 138;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 220, divY);
  ctx.lineTo(W / 2 - 24, divY);
  ctx.moveTo(W / 2 + 24, divY);
  ctx.lineTo(W / 2 + 220, divY);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = "18px serif";
  ctx.fillText("❖", W / 2, divY + 6);

  ctx.fillStyle = accent;
  ctx.font = "700 40px 'Yatra One', serif";
  ctx.fillText("✒️  " + poet, W / 2, H - 82);

  try {
    return canvas.toDataURL(opts.mime || "image/jpeg", opts.quality || 0.86);
  } catch (e) {
    return "";
  }
}

function generateAutoBhavImage(poem) {
  var canvas = document.getElementById("auto-bhav-canvas");
  if (!canvas || !poem) return "";
  var lines = String(poem.content || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean);
  var autoPick = lines.length <= 4 ? lines.join("\n") : lines.slice(0, 4).join("\n");
  return renderAdaptiveRoyalPosterToCanvas(canvas, {
    title: poem.title || "",
    poet: poem.poet || "काव्य चौपाल",
    genre: poem.genre || "काव्य",
    moodId: detectPoemMood(poem.content, poem.mood),
    content: autoPick,
    maxLines: 4,
    mime: "image/jpeg",
    quality: 0.84
  });
}

var DIYA_SVG = "<svg width=\"48\" height=\"48\" viewBox=\"0 0 64 64\" fill=\"none\"><path d=\"M32 7C36.5 15.5 41 20.5 41 27C41 32 37 36 32 36C27 36 23 32 23 27C23 20.5 27.5 15.5 32 7Z\" fill=\"#F7B733\"/><path d=\"M12 37C12 47.5 21 54 32 54C43 54 52 47.5 52 37H12Z\" fill=\"#C6922C\"/></svg>";

var _kcLastBrandLogoRendered = "__unset__";
function renderBrandLogo() {
  var rawLogo = (state && state.settings && state.settings.logo || "").trim();
  var logo = rawLogo || window.KC_LOGO_FALLBACK_DATA_URL || "./icon-512.png";
  var fb = window.KC_LOGO_FALLBACK_DATA_URL || "./icon-512.png";
  if (_kcLastBrandLogoRendered === logo) return;
  _kcLastBrandLogoRendered = logo;
  var splashEl = document.getElementById("splash-logo-wrap");
  var hdrEl = document.getElementById("hdr-logo-wrap");
  var aboutEl = document.getElementById("about-logo-wrap");
  var favLink = document.getElementById("favicon-link");
  var logoFbAttr = " onerror=\"if(!this._kcFbDone){this._kcFbDone=1;this.src='" + String(fb).replace(/'/g, "\\'") + "';}\"";
  if (splashEl) splashEl.innerHTML = "<img src=\"" + esc(logo) + "\" alt=\"काव्य चौपाल लोगो\"" + logoFbAttr + " style=\"width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;\">";
  if (hdrEl) hdrEl.innerHTML = "<img id=\"kc-hdr-logo-img\" src=\"" + esc(logo) + "\" alt=\"काव्य चौपाल लोगो\"" + logoFbAttr + " style=\"width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;\">";
  if (aboutEl) aboutEl.innerHTML = "<img src=\"" + esc(logo) + "\" alt=\"काव्य चौपाल लोगो\"" + logoFbAttr + " style=\"width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;\">";
  if (favLink) favLink.href = logo;
}

function extractYouTubeId(url) {
  if (!url) return "";
  var m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/);
  return (m && m[1]) ? m[1] : "";
}

function initSplashParticles() {
  var box = document.getElementById("splash-particles");
  if (!box) return;
  box.innerHTML = "";
  for (var i = 0; i < 6; i++) {
    var el = document.createElement("span");
    el.className = "spark";
    el.style.left = (12 + i * 15) + "%";
    el.style.top = (42 + (i % 3) * 16) + "%";
    el.style.animationDelay = (i * 0.2) + "s";
    el.style.animationDuration = "2.6s";
    box.appendChild(el);
  }
}

var splashTimer = null;
function startSplashTimer(customMs) {
  clearTimeout(splashTimer);
  var holdMs = typeof customMs === "number" ? customMs : 80;
  splashTimer = setTimeout(function() { dismissSplash(true); }, holdMs);
}
function dismissSplash(fromAuto) {
  clearTimeout(splashTimer);
  var el = document.getElementById("splash-screen");
  if (el) {
    el.classList.add("hide");
    clearTimeout(el._hideDisplayTimer);
    el._hideDisplayTimer = setTimeout(function() {
      if (el.classList.contains("hide")) el.style.display = "none";
    }, 140);
  }
  if (!fromAuto) pushAppView("home");
}
function replaySplash() {
  var el = document.getElementById("splash-screen");
  var bar = document.getElementById("splash-bar");
  if (!el) return;
  clearTimeout(el._hideDisplayTimer);
  el.style.display = "flex";
  void el.offsetWidth;
  el.classList.remove("hide");
  if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "loadBar 2.6s linear forwards"; }
  startSplashTimer(2700);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  var btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.textContent = theme === "night" ? "☀️" : "🌙";
}
function toggleTheme() {
  var current = document.documentElement.getAttribute("data-theme") || "light";
  var next = current === "night" ? "light" : "night";
  applyTheme(next);
  showToast(next === "night" ? "रात्रि महफ़िल थीम सक्रिय" : "स्वर्णिम सारस्वत थीम सक्रिय");
}

function showToast(msg) {
  var t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(function() { t.classList.remove("show"); }, 2800);
}

function esc(str) {
  var s = String(str || "");
  return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split("\"").join("&quot;").split("'").join("&#39;");
}
function arg(str) { return encodeURIComponent(String(str || "")).split("'").join("%27"); }
function dec(str) { try { return decodeURIComponent(str); } catch (e) { return str; } }
function initials(name) { return (name || "क").trim().slice(0, 2); }
function formatTimeHi(ts) {
  if (!ts) return "";
  try { return new Date(ts).toLocaleDateString("hi-IN", { day: "numeric", month: "short" }); } catch (e) { return ""; }
}

function getAllGenres() {
  var set = new Set(DEFAULT_SETTINGS.genres || []);
  (state.settings.genres || []).forEach(function(g) { if (g) set.add(g.trim()); });
  state.poems.forEach(function(p) { if (p.genre) set.add(p.genre.trim()); });
  return Array.from(set);
}

function getAllPoetObjects() {
  var map = new Map();
  state.poets.forEach(function(p) { map.set(p.name.trim(), p); });
  state.poems.forEach(function(pm) {
    var nm = (pm.poet || "").trim();
    if (nm && !map.has(nm)) {
      map.set(nm, { id: "auto_" + nm, name: nm, city: "काव्य चौपाल रचनाकार", photo: "", bio: "काव्य चौपाल मंच के सम्मानित रचनाकार।" });
    }
  });
  return Array.from(map.values());
}

function isViewsHiddenForPoetName(poetName) {
  var nm = (poetName || "").trim();
  if (!nm) return false;
  var pt = state.poets.find(function(x) { return (x.name || "").trim() === nm; });
  return !!(pt && pt.hideViews);
}

/* ============================================================================
   KAVYA CHAUPAL v1.0.0 — REAL-TIME ATOMIC VIEWS & IMPRESSIONS ENGINE
   - Uses atomic batched FieldValue.increment(delta) — zero lost views!
   - Counts EVERY viewport eye-impression (IntersectionObserver) + Spotlight + Click/Daad/Fav
   - Updates DOM view badges in-place (0ms, 60fps, zero flicker)
   ============================================================================ */
var _kcPendingViewDeltas = { poems: {}, poets: {}, videos: {} };
var _kcInFlightViewDeltas = { poems: {}, poets: {}, videos: {} };
var _kcViewFlushTimer = null;
var _kcImpLastAt = {};

function kcFormatViewsCompact(n) {
  var v = Math.max(0, Number(n || 0));
  if (v >= 100000) return (v / 100000).toFixed(1).replace(/\.0$/, "") + "L";
  if (v >= 10000) return (v / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(v);
}

function kcGetPoemDaadCount(p) {
  if (!p) return 0;
  var d = p.daad || {};
  var sum = Number(d.wah || 0) + Number(d.naman || 0) + Number(d.adbhut || 0) +
            Number(d.dil || 0) + Number(d.deep || 0) + Number(d.tali || 0) + Number(d.phool || 0);
  if (sum <= 0 && p.likes) sum = Number(p.likes || 0);
  return Math.max(0, sum);
}

function kcGetMinLogicalViews(p) {
  if (!p) return 0;
  var daad = kcGetPoemDaadCount(p);
  var cmts = 0;
  try {
    if (window.state && Array.isArray(state.comments)) {
      for (var i = 0; i < state.comments.length; i++) {
        if (state.comments[i] && state.comments[i].poemId === p.id) cmts++;
      }
    }
  } catch (e) {}
  if (daad <= 0 && cmts <= 0) return 0;
  // Every clap/comment means real readers opened the poem (historically ~2.5x readers per clap + 3x per comment)
  return Math.ceil(daad * 2.5) + cmts * 3;
}

function kcGetEffectivePoemViews(p) {
  if (!p) return 0;
  var raw = Number(p.views || 0);
  var minV = kcGetMinLogicalViews(p);
  return Math.max(raw, minV);
}

var _kcBackfillStarted = false;
function kcReconcileHistoricalViewsOnce() {
  if (!window.state || !Array.isArray(state.poems) || !state.poems.length) return;
  var toHeal = [];
  state.poems.forEach(function(p) {
    if (!p || !p.id) return;
    var minV = kcGetMinLogicalViews(p);
    var curV = Number(p.views || 0);
    if (minV > curV) {
      p.views = minV;
      kcUpdatePoemViewsDomInPlace(p.id, minV, p.poet);
      if (!p.viewsHealedV25) {
        toHeal.push({ id: p.id, views: minV });
        p.viewsHealedV25 = true;
      }
    }
  });
  if (!toHeal.length || _kcBackfillStarted || !db) return;
  _kcBackfillStarted = true;
  try {
    var batch = db.batch();
    toHeal.slice(0, 45).forEach(function(item) {
      var ref = db.collection(ROOT_COL).doc("poems").collection("items").doc(item.id);
      batch.set(ref, { views: item.views, viewsHealedV25: true }, { merge: true });
    });
    batch.commit().then(function() {
      if (typeof window.kcRefreshHallOfFameNow === "function") window.kcRefreshHallOfFameNow();
    }).catch(function() {
      _kcBackfillStarted = false;
    });
  } catch (e) {
    _kcBackfillStarted = false;
  }
}

window.kcGetPoemDaadCount = kcGetPoemDaadCount;
window.kcGetMinLogicalViews = kcGetMinLogicalViews;
window.kcGetEffectivePoemViews = kcGetEffectivePoemViews;
window.kcReconcileHistoricalViewsOnce = kcReconcileHistoricalViewsOnce;

function kcUpdatePoemViewsDomInPlace(poemId, val, poetName) {
  if (!poemId) return;
  var hidden = (typeof isViewsHiddenForPoetName === "function") ? isViewsHiddenForPoetName(poetName) : false;
  if (hidden) return;
  var fmt = kcFormatViewsCompact(val);
  try {
    if (window.state && state.currentReaderPoemId === poemId) {
      var rb = document.getElementById("reader-views-badge");
      if (rb) rb.textContent = "👁️ " + fmt;
    }
    var safeId = String(poemId).replace(/"/g, '\\"');
    document.querySelectorAll('[data-kc-views-pid="' + safeId + '"]').forEach(function(el) {
      var mode = el.getAttribute("data-kc-vmode") || "short";
      el.textContent = (mode === "long") ? ("👁️ " + fmt + " बार देखा गया") : ("👁️ " + fmt);
    });
  } catch (e) {}
}

function kcUpdatePoetViewsDomInPlace(poetId, val, hideViews) {
  if (!poetId || hideViews) return;
  var fmt = kcFormatViewsCompact(val);
  try {
    var safeId = String(poetId).replace(/"/g, '\\"');
    document.querySelectorAll('[data-kc-views-ptid="' + safeId + '"]').forEach(function(el) {
      el.textContent = "👁️ " + fmt;
    });
  } catch (e) {}
}

function kcUpdateVideoViewsDomInPlace(videoId, val) {
  if (!videoId) return;
  var fmt = kcFormatViewsCompact(val);
  try {
    var safeId = String(videoId).replace(/"/g, '\\"');
    document.querySelectorAll('[data-kc-views-vid="' + safeId + '"]').forEach(function(el) {
      el.textContent = "👁️ " + fmt + " दृश्य";
    });
  } catch (e) {}
}

var _kcSessionImpWrites = 0;
var _kcDailySeenImpCache = null;
function kcCheckAndMarkDailyImp(key) {
  var today = new Date().toISOString().slice(0, 10);
  if (!_kcDailySeenImpCache || _kcDailySeenImpCache.d !== today) {
    _kcDailySeenImpCache = { d: today, m: {} };
    try {
      var raw = localStorage.getItem("kc_seen_imp_day_v2");
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.d === today && parsed.m) _kcDailySeenImpCache = parsed;
      }
    } catch (e) {}
  }
  if (_kcDailySeenImpCache.m[key]) return false;
  if (_kcSessionImpWrites >= 6) return false;
  _kcSessionImpWrites++;
  _kcDailySeenImpCache.m[key] = 1;
  try {
    var keys = Object.keys(_kcDailySeenImpCache.m);
    if (keys.length > 160) {
      var trimmed = {};
      keys.slice(-120).forEach(function(k) { trimmed[k] = 1; });
      _kcDailySeenImpCache.m = trimmed;
    }
    localStorage.setItem("kc_seen_imp_day_v2", JSON.stringify(_kcDailySeenImpCache));
  } catch (e) {}
  return true;
}

function kcScheduleViewsFlush(urgent) {
  if (!db || !window.firebase || !firebase.firestore || !firebase.firestore.FieldValue) return;
  if (urgent) {
    if (_kcViewFlushTimer) { clearTimeout(_kcViewFlushTimer); _kcViewFlushTimer = null; }
    _kcViewFlushTimer = setTimeout(kcFlushPendingViewsNow, 1200);
    return;
  }
  if (_kcViewFlushTimer) return;
  _kcViewFlushTimer = setTimeout(kcFlushPendingViewsNow, 12000);
}

function kcFlushPendingViewsNow() {
  if (_kcViewFlushTimer) { clearTimeout(_kcViewFlushTimer); _kcViewFlushTimer = null; }
  if (!db || !window.firebase || !firebase.firestore || !firebase.firestore.FieldValue) return;

  var cols = ["poems", "poets", "videos"];
  var ops = [];
  cols.forEach(function(col) {
    var map = _kcPendingViewDeltas[col];
    Object.keys(map).forEach(function(docId) {
      var d = Number(map[docId] || 0);
      if (d > 0 && docId && docId.indexOf("auto_") !== 0) {
        ops.push({ col: col, id: docId, delta: d });
        _kcInFlightViewDeltas[col][docId] = (_kcInFlightViewDeltas[col][docId] || 0) + d;
        delete map[docId];
      }
    });
  });
  if (!ops.length) return;

  var batch = db.batch();
  var chunk = ops.slice(0, 40);
  if (ops.length > 40) {
    ops.slice(40).forEach(function(rem) {
      _kcPendingViewDeltas[rem.col][rem.id] = (_kcPendingViewDeltas[rem.col][rem.id] || 0) + rem.delta;
      _kcInFlightViewDeltas[rem.col][rem.id] = Math.max(0, (_kcInFlightViewDeltas[rem.col][rem.id] || 0) - rem.delta);
    });
  }

  chunk.forEach(function(op) {
    var ref = db.collection(ROOT_COL).doc(op.col).collection("items").doc(op.id);
    batch.set(ref, { views: firebase.firestore.FieldValue.increment(op.delta) }, { merge: true });
  });

  batch.commit().then(function() {
    chunk.forEach(function(op) {
      var cur = (_kcInFlightViewDeltas[op.col][op.id] || 0) - op.delta;
      if (cur <= 0) delete _kcInFlightViewDeltas[op.col][op.id];
      else _kcInFlightViewDeltas[op.col][op.id] = cur;
    });
    if (ops.length > 40) kcScheduleViewsFlush(false);
  }).catch(function(err) {
    var code = String((err && err.code) || "");
    var isQuotaOrNet = (code.indexOf("resource-exhausted") !== -1 || code.indexOf("unavailable") !== -1 || (typeof navigator !== "undefined" && navigator.onLine === false));
    if (isQuotaOrNet) {
      // [v25.30] Never fire 40 individual fallback writes during quota/offline error!
      chunk.forEach(function(op) {
        var cur = (_kcInFlightViewDeltas[op.col][op.id] || 0) - op.delta;
        if (cur <= 0) delete _kcInFlightViewDeltas[op.col][op.id];
        else _kcInFlightViewDeltas[op.col][op.id] = cur;
      });
      return;
    }
    chunk.forEach(function(op) {
      var ref = db.collection(ROOT_COL).doc(op.col).collection("items").doc(op.id);
      ref.set({ views: firebase.firestore.FieldValue.increment(op.delta) }, { merge: true })
        .catch(function() {})
        .finally(function() {
          var cur = (_kcInFlightViewDeltas[op.col][op.id] || 0) - op.delta;
          if (cur <= 0) delete _kcInFlightViewDeltas[op.col][op.id];
          else _kcInFlightViewDeltas[op.col][op.id] = cur;
        });
    });
  });
}

window.kcMergePendingViewsIntoCloudList = function(stateKey, cloudList) {
  if (!Array.isArray(cloudList)) return;
  if (stateKey !== "poems" && stateKey !== "poets" && stateKey !== "videos") return;
  var pend = _kcPendingViewDeltas[stateKey] || {};
  var infl = _kcInFlightViewDeltas[stateKey] || {};
  cloudList.forEach(function(item) {
    if (!item || !item.id) return;
    var extra = Number(pend[item.id] || 0) + Number(infl[item.id] || 0);
    var baseV = Number(item.views || 0);
    if (stateKey === "poems") {
      baseV = Math.max(baseV, kcGetMinLogicalViews(item));
    }
    item.views = baseV + extra;
  });
  if (stateKey === "poems") {
    setTimeout(kcReconcileHistoricalViewsOnce, 800);
  }
};

function recordPoemView(poemId, mode) {
  if (!poemId || !window.state || !Array.isArray(state.poems)) return;
  var p = state.poems.find(function(x) { return x && x.id === poemId; });
  if (!p) return;

  var now = Date.now();
  if (mode === "impression") {
    var k = "p:" + poemId;
    if (!kcCheckAndMarkDailyImp(k)) return;
    _kcImpLastAt[k] = now;
  } else {
    _kcImpLastAt["p:" + poemId] = now;
  }

  var curBase = Number(p.views || 0);
  var floorV = kcGetMinLogicalViews(p);
  var bump = (floorV > curBase) ? ((floorV - curBase) + 1) : 1;
  var nextVal = curBase + bump;
  p.views = nextVal;
  _kcPendingViewDeltas.poems[poemId] = (_kcPendingViewDeltas.poems[poemId] || 0) + bump;

  kcUpdatePoemViewsDomInPlace(poemId, nextVal, p.poet);
  if (p.poet && mode !== "impression") {
    try { recordPoetView(p.poet, "poem_touch"); } catch (e) {}
  }

  if (mode !== "impression") {
    saveLocalCache();
    kcScheduleViewsFlush(true);
  } else {
    kcScheduleViewsFlush(false);
  }
}

function recordPoetView(poetName, mode) {
  var nm = (poetName || "").trim();
  if (!nm || !window.state || !Array.isArray(state.poets)) return;
  var pt = state.poets.find(function(x) { return x && (x.name || "").trim() === nm; });
  if (!pt) return;

  var now = Date.now();
  if (mode === "impression") {
    var k = "pt:" + pt.id;
    if (!kcCheckAndMarkDailyImp(k)) return;
    _kcImpLastAt[k] = now;
  }

  var nextVal = Number(pt.views || 0) + 1;
  pt.views = nextVal;
  if (pt.id && pt.id.indexOf("auto_") !== 0) {
    _kcPendingViewDeltas.poets[pt.id] = (_kcPendingViewDeltas.poets[pt.id] || 0) + 1;
  }
  kcUpdatePoetViewsDomInPlace(pt.id, nextVal, pt.hideViews);
  kcScheduleViewsFlush(mode !== "impression");
}

function recordVideoViewUnified(videoId, mode) {
  if (!videoId || !window.state || !Array.isArray(state.videos)) return;
  var v = state.videos.find(function(x) { return x && x.id === videoId; });
  if (!v) return;
  var now = Date.now();
  if (mode === "impression") {
    var k = "v:" + videoId;
    if (!kcCheckAndMarkDailyImp(k)) return;
    _kcImpLastAt[k] = now;
  }
  var nextVal = Number(v.views || 0) + 1;
  v.views = nextVal;
  _kcPendingViewDeltas.videos[videoId] = (_kcPendingViewDeltas.videos[videoId] || 0) + 1;
  kcUpdateVideoViewsDomInPlace(videoId, nextVal);
  kcScheduleViewsFlush(mode !== "impression");
}

window.recordPoemView = recordPoemView;
window.recordPoetView = recordPoetView;
window.recordVideoViewUnified = recordVideoViewUnified;
window.kcFlushPendingViewsNow = kcFlushPendingViewsNow;
window.kcFormatViewsCompact = kcFormatViewsCompact;

document.addEventListener("visibilitychange", function() {
  if (document.visibilityState === "hidden") kcFlushPendingViewsNow();
});
window.addEventListener("pagehide", function() { kcFlushPendingViewsNow(); });


function getCurrentMemberIdentity() {
  if (!state.currentUser || !state.currentUser.email) return null;
  var em = state.currentUser.email.toLowerCase().trim();
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var nm = prof ? (prof.name || "").trim() : (state.currentUser.displayName || em.split("@")[0]);
  return {
    key: "em:" + em,
    email: em,
    name: nm,
    poetId: prof ? prof.id : ""
  };
}

function resolvePoetObjByNameOrId(poetName, poetId) {
  var all = getAllPoetObjects();
  if (poetId) {
    var byId = all.find(function(x) { return x.id === poetId; });
    if (byId) return byId;
  }
  var nm = (poetName || "").trim();
  if (nm) {
    var byNm = all.find(function(x) { return (x.name || "").trim() === nm; });
    if (byNm) return byNm;
  }
  return nm ? { id: "auto_" + nm, name: nm, ownerEmail: "" } : null;
}

function getPoetCanonicalKeys(pt) {
  if (!pt) return [];
  var keys = [];
  if (pt.ownerEmail && pt.ownerEmail.trim()) keys.push("em:" + pt.ownerEmail.toLowerCase().trim());
  if (pt.id && pt.id.indexOf("auto_") !== 0) keys.push("id:" + pt.id);
  if (pt.name && pt.name.trim()) keys.push("nm:" + pt.name.trim());
  return keys;
}

function doesFollowRecordMatchTarget(f, pt) {
  if (!f || !pt) return false;
  var keys = getPoetCanonicalKeys(pt);
  if (f.targetKey && keys.indexOf(f.targetKey) !== -1) return true;
  if (f.targetEmail && pt.ownerEmail && f.targetEmail.toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim()) return true;
  if (f.targetPoetId && pt.id && f.targetPoetId === pt.id) return true;
  if (f.targetPoetName && pt.name && f.targetPoetName.trim() === pt.name.trim()) return true;
  return false;
}

function doesFollowRecordMatchFollower(f, pt) {
  if (!f || !pt) return false;
  var keys = getPoetCanonicalKeys(pt);
  if (f.followerKey && keys.indexOf(f.followerKey) !== -1) return true;
  if (f.followerEmail && pt.ownerEmail && f.followerEmail.toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim()) return true;
  if (f.followerPoetId && pt.id && f.followerPoetId === pt.id) return true;
  if (f.followerName && pt.name && f.followerName.trim() === pt.name.trim()) return true;
  return false;
}

function getFollowersForPoet(pt) {
  if (!pt) return [];
  var seen = {};
  return (state.follows || []).filter(function(f) {
    if (!doesFollowRecordMatchTarget(f, pt)) return false;
    var k = f.followerKey || f.followerEmail || f.followerName || f.id;
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  });
}

function getFollowingForPoet(pt) {
  if (!pt) return [];
  var seen = {};
  return (state.follows || []).filter(function(f) {
    if (!doesFollowRecordMatchFollower(f, pt)) return false;
    var k = f.targetKey || f.targetEmail || f.targetPoetName || f.id;
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  });
}

function getFollowRelationState(poetName, poetId) {
  var me = getCurrentMemberIdentity();
  var target = resolvePoetObjByNameOrId(poetName, poetId);
  if (!target) return { isSelf: false, isFollowing: false, followsMe: false, label: "➕ फ़ॉलो करें" };
  if (me) {
    var myKeys = [me.key];
    if (me.poetId) myKeys.push("id:" + me.poetId);
    if (me.name) myKeys.push("nm:" + me.name);
    var tKeys = getPoetCanonicalKeys(target);
    var isSelf = myKeys.some(function(k) { return tKeys.indexOf(k) !== -1; });
    if (isSelf) return { isSelf: true, isFollowing: false, followsMe: false, label: "" };

    var myPseudoPt = { id: me.poetId, name: me.name, ownerEmail: me.email };
    var isFollowing = (state.follows || []).some(function(f) {
      return doesFollowRecordMatchFollower(f, myPseudoPt) && doesFollowRecordMatchTarget(f, target);
    });
    var followsMe = (state.follows || []).some(function(f) {
      return doesFollowRecordMatchFollower(f, target) && doesFollowRecordMatchTarget(f, myPseudoPt);
    });
    var lbl = "➕ फ़ॉलो करें";
    if (isFollowing && followsMe) lbl = "🤝 परस्पर जुड़े (Mutual)";
    else if (isFollowing) lbl = "✓ फ़ॉलो किया गया";
    else if (followsMe) lbl = "🔁 फ़ॉलोबैक करें";
    return { isSelf: false, isFollowing: isFollowing, followsMe: followsMe, label: lbl };
  }
  return { isSelf: false, isFollowing: false, followsMe: false, label: "➕ फ़ॉलो करें" };
}

function toggleFollowPoet(poetName, poetId) {
  var me = getCurrentMemberIdentity();
  if (!me) {
    showToast("फ़ॉलो या फ़ॉलोबैक करने के लिए कृपया पहले लॉगिन करें 🔐");
    openSubmitModal("poet");
    return;
  }
  var target = resolvePoetObjByNameOrId(poetName, poetId);
  if (!target) return;
  var rel = getFollowRelationState(target.name, target.id);
  if (rel.isSelf) {
    showToast("यह आपकी स्वयं की प्रोफ़ाइल है");
    return;
  }
  var myPseudoPt = { id: me.poetId, name: me.name, ownerEmail: me.email };
  var existingList = (state.follows || []).filter(function(f) {
    return doesFollowRecordMatchFollower(f, myPseudoPt) && doesFollowRecordMatchTarget(f, target);
  });

  if (existingList.length) {
    var idsToRemove = existingList.map(function(x) { return x.id; });
    state.follows = state.follows.filter(function(f) { return idsToRemove.indexOf(f.id) === -1; });
    saveLocalCache();
    renderAll();
    var _rmFol = document.getElementById("reader-modal"); if (_rmFol && _rmFol.classList.contains("open") && state.currentReaderPoemId) openReader(state.currentReaderPoemId);
    idsToRemove.forEach(function(fid) { cloudDeleteDoc("follows", fid); });
    showToast(target.name + " जी को अनफ़ॉलो किया गया");
  } else {
    var tKey = (target.ownerEmail && target.ownerEmail.trim())
      ? ("em:" + target.ownerEmail.toLowerCase().trim())
      : ((target.id && target.id.indexOf("auto_") !== 0) ? ("id:" + target.id) : ("nm:" + target.name.trim()));
    var docId = ("flw_" + me.email + "__" + tKey).replace(/[^a-zA-Z0-9_@.-]/g, "_");
    var rec = {
      id: docId,
      followerKey: me.key,
      followerEmail: me.email,
      followerName: me.name,
      followerPoetId: me.poetId || "",
      targetKey: tKey,
      targetEmail: (target.ownerEmail || "").toLowerCase().trim(),
      targetPoetId: target.id || "",
      targetPoetName: target.name || "",
      createdAt: Date.now()
    };
    state.follows.unshift(rec);
    saveLocalCache();
    renderAll();
    var _rmFol = document.getElementById("reader-modal"); if (_rmFol && _rmFol.classList.contains("open") && state.currentReaderPoemId) openReader(state.currentReaderPoemId);
    cloudSaveDoc("follows", docId, rec);
    var isFollowBack = rel.followsMe;
    if (rec.targetEmail) {
      pushNotification(
        isFollowBack ? ("🤝 " + me.name + " ने आपको फ़ॉलोबैक किया!") : ("➕ " + me.name + " ने आपको फ़ॉलो किया"),
        isFollowBack ? "अब आप दोनों परस्पर जुड़े हुए हैं।" : "अपने ‘मेरा कॉर्नर > फ़ॉलोअर्स’ से आप भी फ़ॉलोबैक कर सकते हैं।",
        "info",
        me.poetId || "",
        rec.targetEmail
      );
    }
    showToast(isFollowBack ? ("🤝 " + target.name + " जी को फ़ॉलोबैक किया गया!") : ("✓ अब आप " + target.name + " जी को फ़ॉलो कर रहे हैं"));
  }
}

function buildFollowActionBtnHTML(poetName, poetId, extraStyle) {
  var rel = getFollowRelationState(poetName, poetId);
  if (rel.isSelf) return "";
  var cls = rel.isFollowing ? "sm-btn" : (rel.followsMe ? "btn-approve" : "action-btn gold");
  var st = extraStyle || "padding:5px 11px; font-size:12px; border-radius:99px;";
  return "<button type=\"button\" class=\"" + cls + "\" style=\"" + st + "\" onclick=\"event.stopPropagation(); toggleFollowPoet(dec(\'" + arg(poetName) + "\'), dec(\'" + arg(poetId || "") + "\'))\">" + esc(rel.label) + "</button>";
}

function getPoetByEmail(email, fallbackName) {
  var em = (email || "").toLowerCase().trim();
  if (!em) return null;
  return (state.poets || []).find(function(pt) {
    if (!pt) return false;
    if ((pt.ownerEmail || "").toLowerCase().trim() === em) return true;
    if (Array.isArray(pt.linkedEmails) && pt.linkedEmails.some(function(x) { return String(x || "").toLowerCase().trim() === em; })) return true;
    return false;
  }) || null;
}
window.kcSaveOwnLocalProfileByEmail = kcSaveOwnLocalProfileByEmail;
function kcSaveOwnLocalProfileByEmail(email, profileObj) {
  try {
    var em = String(email || "").toLowerCase().trim();
    if (!em || !profileObj) return;
    var map = JSON.parse(localStorage.getItem("kc_own_profile_by_email_v1") || "{}") || {};
    var slim = Object.assign({}, profileObj);
    if (typeof slim.photo === "string" && slim.photo.indexOf("data:") === 0 && slim.photo.length > 12000) slim.photo = "";
    map[em] = slim;
    localStorage.setItem("kc_own_profile_by_email_v1", JSON.stringify(map));
  } catch (e) {}
}
function kcReadOwnLocalProfileByEmail(email) {
  try {
    var em = String(email || "").toLowerCase().trim();
    if (!em) return null;
    var map = JSON.parse(localStorage.getItem("kc_own_profile_by_email_v1") || "{}") || {};
    return map[em] || null;
  } catch (e) { return null; }
}
function kcFetchOwnPendingProfileFromCloud(email) {
  var em = String(email || "").toLowerCase().trim();
  if (!em || !db || typeof ROOT_COL === "undefined") return;
  var rootRef = db.collection(ROOT_COL);
  Promise.all([
    rootRef.doc("pending_poets").collection("items").where("ownerEmail", "==", em).limit(3).get().catch(function() { return null; }),
    rootRef.doc("poets").collection("items").where("ownerEmail", "==", em).limit(3).get().catch(function() { return null; }),
    rootRef.doc("poets").collection("items").where("linkedEmails", "array-contains", em).limit(3).get().catch(function() { return null; })
  ]).then(function(res) {
    if (res[2] && !res[2].empty) {
      res[2].forEach(function(d) {
        var objL = Object.assign({ id: d.id }, d.data() || {});
        var ixL = (state.poets || []).findIndex(function(x) { return x && x.id === objL.id; });
        if (ixL >= 0) state.poets[ixL] = objL; else state.poets.push(objL);
        kcSaveOwnLocalProfileByEmail(em, objL);
      });
    }
    var changed = false;
    if (res[0] && !res[0].empty) {
      res[0].forEach(function(d) {
        var obj = Object.assign({ id: d.id }, d.data() || {});
        var ix = (state.pendingPoets || []).findIndex(function(x) { return x && x.id === obj.id; });
        if (ix >= 0) state.pendingPoets[ix] = obj; else state.pendingPoets.unshift(obj);
        kcSaveOwnLocalProfileByEmail(em, obj);
        changed = true;
      });
    }
    if (res[1] && !res[1].empty) {
      res[1].forEach(function(d) {
        var obj = Object.assign({ id: d.id }, d.data() || {});
        var ix = (state.poets || []).findIndex(function(x) { return x && x.id === obj.id; });
        if (ix >= 0) state.poets[ix] = obj; else state.poets.push(obj);
        kcSaveOwnLocalProfileByEmail(em, obj);
        changed = true;
      });
    }
    if (changed) {
      var sm = document.getElementById("submit-modal");
      if (sm && sm.classList.contains("open") && typeof renderSubmitModal === "function") renderSubmitModal();
      if (state.activeTab === "corner" && typeof renderMyCorner === "function") renderMyCorner();
    }
  });
}
function getPendingPoetByEmail(email) {
  var em = (email || "").toLowerCase().trim();
  if (!em) return null;
  var inMem = (state.pendingPoets || []).find(function(pt) { return pt && (pt.ownerEmail || "").toLowerCase().trim() === em; }) || null;
  if (inMem) return inMem;
  return kcReadOwnLocalProfileByEmail(em);
}
function getAdminByEmail(email, fallbackName) {
  var em = (email || "").toLowerCase().trim();
  if (!em) return null;
  return (state.admins || []).find(function(a) {
    if (!a) return false;
    if ((a.ownerEmail || "").toLowerCase().trim() === em) return true;
    if (Array.isArray(a.linkedEmails) && a.linkedEmails.some(function(x) { return String(x || "").toLowerCase().trim() === em; })) return true;
    return false;
  }) || null;
}
function syncLinkedProfilesForCurrentUser(userObj) {
  if (!userObj || !userObj.email) return;
  var em = userObj.email.toLowerCase().trim();
  var matchedPoet = getPoetByEmail(em);
  var matchedAdmin = getAdminByEmail(em);
  if ((state.settings.adminEmail && em === state.settings.adminEmail.toLowerCase().trim()) || matchedAdmin) {
    state.adminUnlocked = true;
  } else {
    state.adminUnlocked = false;
  }
  registerCurrentUserInSocialDirectory(userObj, matchedPoet);
  listenForIncomingCalls(em);
  if (typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
    window.kcFetchMyPoemsDirectlyFromFirestore(em, matchedPoet && matchedPoet.name);
  }
  if (typeof window.kcFlushPendingCloudWritesNow === "function") {
    setTimeout(function() { window.kcFlushPendingCloudWritesNow(true); }, 1000);
  }
  try {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(function() {});
    }
  } catch (e) {}
}

var _chaupalHeartbeatTimer = null;
var _chaupalPresenceAlertedMap = {};

function isMemberCurrentlyActive(u) {
  if (!u) return false;
  if (u.isOffline === true) return false;
  var lastTs = Number(u.lastActiveAt || u.updatedAt || 0);
  if (!lastTs) return false;
  return (Date.now() - lastTs) <= 240000;
}

function isPersonCurrentlyActive(personObj) {
  if (!personObj) return false;
  if (personObj.online === true) return true;
  var em = (personObj.ownerEmail || personObj.email || "").toLowerCase().trim();
  var nm = normalizePersonMatchKey(personObj.name);
  var actList = getCurrentlyActiveMembers("");
  return actList.some(function(m) {
    var mEm = (m.email || "").toLowerCase().trim();
    var mNm = normalizePersonMatchKey(m.name);
    return (em && mEm && em === mEm) || (nm && mNm && (nm === mNm || nm.indexOf(mNm) === 0 || mNm.indexOf(nm) === 0));
  });
}

function activeBlueDotHTML(isAct, labelText) {
  if (!isAct) return "";
  var txt = labelText ? (" " + labelText) : "";
  return "<span title=\"अभी ऐप पर सक्रिय (Active)\" style=\"display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:999px; background:rgba(37,99,235,0.14); border:1px solid rgba(59,130,246,0.55); color:#1D4ED8; font-size:11px; font-weight:700; line-height:1.2;\"><span style=\"width:8px; height:8px; border-radius:50%; background:#2563EB; box-shadow:0 0 7px #2563EB; display:inline-block;\"></span>" + esc(txt) + "</span>";
}

function getCurrentlyActiveMembers(excludeEmail) {
  var ex = (excludeEmail || "").toLowerCase().trim();
  return getAllCallableMembers(ex).filter(function(m) { return !!m.online; });
}

function notifyActiveMembersUpdate(prevList, nextList) {
  var prevMap = {};
  (prevList || []).forEach(function(p) { prevMap[(p.email || "").toLowerCase().trim()] = true; });
  (nextList || []).forEach(function(m) {
    var em = (m.email || "").toLowerCase().trim();
    if (!em || prevMap[em]) return;
    if (_chaupalPresenceAlertedMap[em]) return;
    _chaupalPresenceAlertedMap[em] = true;
    showToast("🔵 " + (m.name || em) + " अभी ऐप पर सक्रिय हैं");
  });
}

var _kcLastHeartbeatSentAt = 0;
function sendMemberPresenceHeartbeat(isLeaving) {
  var uObj = state.currentUser;
  if (!uObj || !uObj.email) return;
  var nowTs = Date.now();
  // [v91 Quota & KV Shield] 2-minute rate-limit + NEVER purge /catalog/extra KV cache on routine presence ticks!
  if (!isLeaving && _kcLastHeartbeatSentAt && (nowTs - _kcLastHeartbeatSentAt < 120000)) {
    return;
  }
  _kcLastHeartbeatSentAt = nowTs;
  var em = uObj.email.toLowerCase().trim();
  var matchedPoet = (typeof getPoetByEmail === "function") ? getPoetByEmail(em, uObj.displayName) : null;
  var matchedAdm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, uObj.displayName) : null;
  var nm = (matchedPoet && matchedPoet.name) || (matchedAdm && matchedAdm.name) || uObj.displayName || em.split("@")[0];
  var bestPic = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(matchedPoet, matchedAdm, em) : ((matchedPoet && matchedPoet.photo && !kcIsEmailAvatarUrl(matchedPoet.photo)) ? matchedPoet.photo : "");
  var recId = "suser_" + em.replace(/[^a-zA-Z0-9_@.-]/g, "_");
  var prevU = Array.isArray(state.socialUsers) ? state.socialUsers.find(function(u) { return u && (u.email || "").toLowerCase().trim() === em; }) : null;
  var devLbl = (typeof window.kcGetTelemetryDeviceLabel === "function") ? window.kcGetTelemetryDeviceLabel() : ((prevU && prevU.device) || "");
  var rec = Object.assign({}, prevU || {}, {
    id: recId,
    email: em,
    name: nm,
    poetId: (matchedPoet && matchedPoet.id) || "",
    city: (matchedPoet && matchedPoet.city) || (matchedAdm && matchedAdm.city) || "",
    photo: bestPic || "",
    device: devLbl,
    activeTab: (state && state.activeTab) || "poems",
    joinedAt: (prevU && prevU.joinedAt) || nowTs,
    isOffline: !!isLeaving,
    fcmToken: (function(){ try { if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") { var nt = window.KCNativeNotify.getFcmToken() || ""; if (nt.length > 15) return nt; } } catch (e) {} try { return window.KC_NATIVE_FCM_TOKEN || localStorage.getItem("kc_native_fcm_token") || ""; } catch (e2) { return window.KC_NATIVE_FCM_TOKEN || ""; } })(),
    fcmUpdatedAt: nowTs,
    lastActiveAt: isLeaving ? (nowTs - 180000) : nowTs,
    updatedAt: nowTs
  });
  if (!Array.isArray(state.socialUsers)) state.socialUsers = [];
  var idx = state.socialUsers.findIndex(function(u) { return (u.email || "").toLowerCase().trim() === em; });
  if (idx >= 0) state.socialUsers[idx] = rec; else state.socialUsers.unshift(rec);
  // Direct lightweight Firestore merge write — skips /catalog/purge KV wipe & skips retry-queue bloat!
  if (db && typeof ROOT_COL !== "undefined") {
    var safeRec = kcPrepareSafeFirestoreDoc("social_users", rec);
    db.collection(ROOT_COL).doc("social_users").collection("items").doc(recId).set(safeRec, { merge: true }).catch(function() {});
  }
}

function startPresenceHeartbeatLoop() {
  if (_chaupalHeartbeatTimer) return; // Already running — do NOT reset or double-write!
  _chaupalHeartbeatTimer = setInterval(function() {
    if (window.chaupalStudioState && (chaupalStudioState.isRecording || chaupalStudioState.isLiveOnApp)) return;
    if (window.__KC_SS_ACTIVE_ROOM_ID__) return; // Swar-Sabha already tracks live presence via Cloudflare Edge!
    if (document.visibilityState === "visible" && state.currentUser && state.currentUser.email) {
      sendMemberPresenceHeartbeat(false);
    }
  }, 210000);
  if (!window._chaupalPresenceHooksBound) {
    window._chaupalPresenceHooksBound = true;
    document.addEventListener("visibilitychange", function() {
      if (document.visibilityState === "visible") {
        sendMemberPresenceHeartbeat(false);
        if (typeof renderActivePresenceBar === "function") renderActivePresenceBar();
      }
    });
    window.addEventListener("beforeunload", function() {
      sendMemberPresenceHeartbeat(true);
    });
  }
}

function registerCurrentUserInSocialDirectory(userObj, matchedPoet) {
  if (!userObj || !userObj.email) return;
  sendMemberPresenceHeartbeat(false);
  startPresenceHeartbeatLoop();
}

function getAllCallableMembers(excludeEmail) {
  var ex = (excludeEmail || "").toLowerCase().trim();
  var map = new Map();
  // 1. Registered live users in social_users
  (state.socialUsers || []).forEach(function(u) {
    var em = (u.email || "").toLowerCase().trim();
    if (!em || em === ex) return;
    var activeNow = isMemberCurrentlyActive(u);
    var prev = map.get(em);
    map.set(em, {
      email: em,
      name: u.name || (prev && prev.name) || em.split("@")[0],
      city: u.city || (prev && prev.city) || "",
      photo: u.photo || (prev && prev.photo) || "",
      poetId: u.poetId || (prev && prev.poetId) || "",
      online: activeNow || !!(prev && prev.online),
      lastActiveAt: Number(u.lastActiveAt || u.updatedAt || 0)
    });
  });
  // 2. Poets with ownerEmail
  (state.poets || []).forEach(function(pt) {
    var em = (pt.ownerEmail || "").toLowerCase().trim();
    if (!em || em === ex) return;
    if (!map.has(em)) {
      map.set(em, {
        email: em,
        name: pt.name || em.split("@")[0],
        city: pt.city || "",
        photo: pt.photo || "",
        poetId: pt.id || "",
        online: false
      });
    } else {
      var cur = map.get(em);
      if (pt.name) cur.name = pt.name;
      if (pt.city) cur.city = pt.city;
      if (pt.photo) cur.photo = pt.photo;
    }
  });
  // 3. Admins with ownerEmail
  (state.admins || []).forEach(function(a) {
    var em = (a.ownerEmail || "").toLowerCase().trim();
    if (!em || em === ex) return;
    if (!map.has(em)) {
      map.set(em, {
        email: em,
        name: a.name || em.split("@")[0],
        city: a.city || "",
        photo: a.photo || "",
        poetId: a.linkedPoetId || "",
        online: false
      });
    }
  });
  return Array.from(map.values());
}

function resolveTargetEmailForPerson(peerEmail, peerName) {
  var tEm = (peerEmail || "").toLowerCase().trim();
  if (tEm) return tEm;
  var nm = (peerName || "").trim();
  if (!nm) return "";
  // Search socialUsers by exact or partial name match
  var su = (state.socialUsers || []).find(function(u) {
    return (u.name || "").trim() === nm || (u.name || "").trim().indexOf(nm) !== -1 || nm.indexOf((u.name || "").trim()) !== -1;
  });
  if (su && su.email) return su.email.toLowerCase().trim();
  // Search poets by name
  var pt = (state.poets || []).find(function(p) {
    return p.ownerEmail && ((p.name || "").trim() === nm || (p.name || "").trim().indexOf(nm) !== -1);
  });
  if (pt && pt.ownerEmail) return pt.ownerEmail.toLowerCase().trim();
  // Search admins by name
  var adm = (state.admins || []).find(function(a) {
    return a.ownerEmail && ((a.name || "").trim() === nm || (a.name || "").trim().indexOf(nm) !== -1);
  });
  if (adm && adm.ownerEmail) return adm.ownerEmail.toLowerCase().trim();
  if (nm.indexOf("राहुल") !== -1) return MASTER_UNRESTRICTED_ADMIN_EMAIL;
  return "";
}
function startPromotePoetToAdmin(poetId) {
  var pt = (state.poets || []).find(function(x) { return x && x.id === poetId; });
  if (pt && typeof window.quickPromotePoetToAdminNow === "function") {
    window.quickPromotePoetToAdminNow(pt.id, pt.name || "");
    return;
  }
  state.promotingPoetId = poetId;
  state.adminTab = "poets";
  renderAdminStudio();
}
function cancelPromotePoetToAdmin() {
  state.promotingPoetId = null;
  renderAdminStudio();
}
function savePromotedPoetAsAdmin(poetId) {
  var pt = state.poets.find(function(x) { return x.id === poetId; });
  if (!pt) { showToast("कवि प्रोफ़ाइल नहीं मिली"); return; }
  var desig = ((document.getElementById("f-promo-desig") || { value: "" }).value || "").trim();
  var roleTxt = ((document.getElementById("f-promo-role") || { value: "" }).value || "").trim();
  var ordVal = parseInt(((document.getElementById("f-promo-order") || { value: "" }).value || ""), 10);
  if (!desig) { showToast("कृपया एडमिन पद लिखें"); return; }

  var existingAdm = state.admins.find(function(a) {
    return a.linkedPoetId === pt.id || (a.name || "").trim() === (pt.name || "").trim() || (pt.ownerEmail && (a.ownerEmail || "").toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim());
  });
  var admId = existingAdm ? existingAdm.id : ("admin_" + Date.now());
  var bioSummary = [
    pt.occupation ? ("भूमिका: " + pt.occupation) : "",
    pt.mainGenres ? ("मुख्य विधा: " + pt.mainGenres) : "",
    pt.special || pt.bio || ""
  ].filter(Boolean).join(" • ");

  var admRecord = {
    id: admId,
    name: pt.name,
    designation: desig,
    city: pt.city || "",
    role: roleTxt || pt.occupation || "एडमिन एवं साहित्य संयोजन",
    photo: pt.photo || (existingAdm && existingAdm.photo) || "",
    bio: bioSummary || (existingAdm && existingAdm.bio) || "",
    ownerEmail: pt.ownerEmail || (existingAdm && existingAdm.ownerEmail) || "",
    linkedPoetId: pt.id,
    order: !isNaN(ordVal) ? ordVal : ((existingAdm && existingAdm.order) || (state.admins.length + 1))
  };

  if (existingAdm) {
    state.admins = state.admins.map(function(a) { return a.id === admId ? admRecord : a; });
  } else {
    state.admins.push(admRecord);
  }
  state.admins.sort(function(a, b) { return (a.order || 99) - (b.order || 99); });
  state.promotingPoetId = null;

  cloudSaveDoc("admins", admId, admRecord).then(function() {
    renderAll();
    renderAdminStudio();
    showToast(pt.name + " जी को बिना दोहराव एडमिन प्रोफ़ाइल में शामिल कर लिया गया 👑");
  });
}

function renderActivePresenceBar() {
  var el = document.getElementById("global-active-presence-bar");
  if (!el) return;
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me) {
    el.style.display = "none";
    el.innerHTML = "";
    return;
  }
  var activeList = getCurrentlyActiveMembers(me.email);
  el.style.display = "block";
  if (!activeList.length) {
    el.style.display = "none";
    el.innerHTML = "";
    return;
  }
  el.innerHTML =
    "<div style=\"padding:10px 13px; border-radius:14px; background:linear-gradient(135deg, rgba(21,128,61,0.12) 0%, var(--bg-elevated) 100%); border:1.5px solid #22C55E; box-shadow:var(--shadow);\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:7px;\">" +
        "<span style=\"font-size:12.5px; font-weight:700; color:#15803D;\">🟢 अभी ऐप पर सक्रिय (" + activeList.length + " सदस्य)</span>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"border-color:#22C55E;\" onclick=\"chaupalSocialState.subTab='call'; switchTab('social')\">🎙️ कॉन्फ्रेंस में जोड़ें</button>" +
      "</div>" +
      "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
        activeList.map(function(m) {
          return "<div style=\"display:inline-flex; align-items:center; gap:6px; padding:4px 9px; border-radius:999px; background:var(--bg); border:1px solid var(--border); font-size:12px;\">" +
            "<span style=\"width:8px; height:8px; border-radius:50%; background:#2563EB; box-shadow:0 0 7px #2563EB; display:inline-block;\"></span>" +
            "<strong style=\"cursor:pointer;\" onclick=\"openDirectChatWithPerson(dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">" + esc(m.name) + "</strong>" +
            "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 7px; font-size:11px;\" onclick=\"startDirectCallWithPerson('audio', dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">🎙️</button>" +
            "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 7px; font-size:11px;\" onclick=\"startDirectCallWithPerson('video', dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">🎥</button>" +
          "</div>";
        }).join("") +
      "</div>" +
    "</div>";
}

function renderGlobalActiveCallBanner() {
  var b = document.getElementById("global-active-call-banner");
  if (!b) return;
  if (chaupalSocialState.incomingCallDoc) {
    var inc = chaupalSocialState.incomingCallDoc;
    b.style.display = "block";
    b.innerHTML =
      "<div style=\"padding:12px 14px; border-radius:16px; background:linear-gradient(135deg, #14532D 0%, #052E16 100%); color:#FFFDF7; border:2px solid #4ADE80; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; box-shadow:0 10px 26px rgba(0,0,0,0.3);\">" +
        "<div><div style=\"font-size:11.5px; color:#86EFAC; font-weight:700;\">📞 आने वाली " + (inc.callType === "audio" ? "ऑडियो कॉल" : "वीडियो कॉल") + "</div><div class=\"font-royal\" style=\"font-size:17px;\">" + esc(inc.callerName || inc.callerEmail || "सदस्य") + "</div></div>" +
        "<div style=\"display:flex; gap:8px;\"><button type=\"button\" class=\"btn-approve\" onclick=\"acceptIncomingCall()\">✅ स्वीकार करें</button><button type=\"button\" class=\"btn-reject\" onclick=\"declineIncomingCall()\">❌ मना करें</button></div>" +
      "</div>";
    return;
  }
  if (chaupalSocialState.activeCallSession) {
    var cs = chaupalSocialState.activeCallSession;
    b.style.display = "block";
    b.innerHTML =
      "<div style=\"padding:11px 14px; border-radius:16px; background:linear-gradient(135deg, #5B1118 0%, #2B080D 100%); color:#FFF9EC; border:1.5px solid #F7DC8B; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
        "<div style=\"cursor:pointer;\" onclick=\"chaupalSocialState.subTab=\'call\'; switchTab(\'social\')\"><div style=\"font-size:11.5px; color:#FCE49C; font-weight:700;\">" + (cs.type === "audio" ? "🎙️ ऑडियो कॉन्फ्रेंस सक्रिय" : "🎥 वीडियो कॉन्फ्रेंस सक्रिय") + "</div><div style=\"font-size:13.5px; font-weight:700;\">" + esc(cs.target) + "</div></div>" +
        "<div style=\"display:flex; gap:7px;\"><button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 11px; font-size:12px;\" onclick=\"chaupalSocialState.subTab=\'call\'; switchTab(\'social\')\">📺 कॉल स्क्रीन खोलें</button><button type=\"button\" class=\"action-btn danger\" style=\"padding:6px 11px; font-size:12px;\" onclick=\"stopChaupalCallSession()\">📞 काटें</button></div>" +
      "</div>";
    return;
  }
  b.style.display = "none";
  b.innerHTML = "";
}

function renderTopAccountBar() {
  renderActivePresenceBar();
  renderGlobalActiveCallBanner();
  var bar = document.getElementById("top-account-bar");
  if (!bar) return;
  if (!state.currentUser || !state.currentUser.email) {
    bar.innerHTML =
      "<div class=\"top-account-left\">" +
      "<div class=\"top-account-av\">🔐</div>" +
      "<div style=\"min-width:0;\">" +
      "<div class=\"top-account-title\">सदस्य एवं रचनाकार खाता</div>" +
      "<div class=\"top-account-sub\">अपना कॉर्नर बनाने, कवि चित्र जोड़ने व रचना पोस्ट करने के लिए लॉगिन करें</div>" +
      "</div></div>" +
      "<div class=\"top-account-btns\">" +
      "<button class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"signInWithGoogle(\'poet\')\">🔐 लॉगिन करें</button>" +
      "<button class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"openSubmitModal(\'poet\')\">प्रोफ़ाइल बनाएँ</button>" +
      "</div>";
    return;
  }
  var em = state.currentUser.email;
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var isPub = !!getPoetByEmail(em);
  var _tbRealPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(prof, null, em) : ((prof && prof.photo && !kcIsEmailAvatarUrl(prof.photo)) ? prof.photo : "");
  var av = _tbRealPh ? ("<img src=\"" + _tbRealPh + "\">") : esc(initials(prof ? prof.name : em));
  var titleTxt = prof ? (prof.name + (isPub ? " • मेरा कॉर्नर सक्रिय" : " • प्रोफ़ाइल समीक्षाधीन")) : ("लॉगिन: " + em);
  var subTxt = em + (prof && prof.city ? (" • 📍 " + prof.city) : "");
  bar.innerHTML =
    "<div class=\"top-account-left\">" +
    "<div class=\"top-account-av\">" + av + "</div>" +
    "<div style=\"min-width:0;\">" +
    "<div class=\"top-account-title\">" + esc(titleTxt) + "</div>" +
    "<div class=\"top-account-sub\">" + esc(subTxt) + "</div>" +
    "</div></div>" +
    "<div class=\"top-account-btns\">" +
    ("<button class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"enableDevicePushNotifications()\">🔔 फ़ोन व ईमेल अलर्ट</button>") +
    "<button class=\"sm-btn\" onclick=\"openMyCorner()\">🏛️ मेरा कॉर्नर</button>" +
    "<button class=\"sm-btn\" onclick=\"openSubmitModal(\'poem\')\">✍️ रचना लिखें</button>" +
    "<button class=\"sm-btn del\" onclick=\"signOutAccount()\">लॉगआउट</button>" +
    "</div>";
}

function switchTab(tabName, fromPop) {
  if (tabName === "manch" && !window.__kcOpeningManchDirectSub) {
    if (typeof window.kcCloseManchSection === "function") window.kcCloseManchSection();
  }
  if (tabName !== "manch" && typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
    window.kcExitAllStudioOverlaysAndChrome(true);
  }
  if (tabName === "social") {
    if (typeof window.kcEnsureSocialLiveSync === "function") window.kcEnsureSocialLiveSync();
  } else {
    if (typeof window.kcScheduleSocialLiveDetach === "function") window.kcScheduleSocialLiveDetach();
  }
  if (tabName === "corner" && typeof window.kcLoadAdminAndCornerData === "function") {
    window.kcLoadAdminAndCornerData(false);
  }
  if (typeof window.kcEnsureLiveRelaySync === "function") {
    window.kcEnsureLiveRelaySync(tabName === "manch" && (state.manchSub === "videos" || state.manchSub === "studio"));
  }
  var _prevTabName = state.activeTab;
  if (!fromPop && _prevTabName !== tabName) pushAppView("tab-" + tabName);
  state.activeTab = tabName;
  persistCurrentViewState();
  document.querySelectorAll(".tab-view").forEach(function(v) { v.classList.remove("active"); });
  var target = document.getElementById("tab-" + tabName);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === tabName); });
  /* [v1.0.0] Never force-open events when entering Manch tab */
  if (tabName === "poets") {
    state.activePoetName = null;
    var plv = document.getElementById("poets-list-view");
    var pdv = document.getElementById("poet-detail-view");
    if (plv) plv.style.display = "block";
    if (pdv) pdv.style.display = "none";
  }
  if (tabName === "admins") {
    state.activeAdminId = null;
    var alv = document.getElementById("admins-list-view");
    var adv = document.getElementById("admin-detail-view");
    if (alv) alv.style.display = "block";
    if (adv) adv.style.display = "none";
  }
  if (_prevTabName !== tabName) {
    window.__kcProgrammaticScrollAt = Date.now();
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  if (typeof window.kcRenderAllImmediate === "function") window.kcRenderAllImmediate();
  else renderAll();
}

function openMyCorner(subTab) {
  if (subTab) state.cornerSubTab = subTab;
  switchTab("corner");
}
window.kcManualSyncMyCornerPoems = function() {
  if (typeof showToast === "function") showToast("☁️ क्लाउड से आपकी सभी रचनाएँ लाई जा रही हैं…");
  var jobs = [];
  if (typeof window.kcFlushPendingCloudWritesNow === "function") jobs.push(window.kcFlushPendingCloudWritesNow(false));
  if (typeof window.kcRefreshCloudCatalogNow === "function") jobs.push(window.kcRefreshCloudCatalogNow(true));
  if (state.currentUser && state.currentUser.email && typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
    jobs.push(window.kcFetchMyPoemsDirectlyFromFirestore(state.currentUser.email));
  }
  Promise.all(jobs).then(function() {
    renderMyCorner();
    if (typeof showToast === "function") showToast("✅ क्लाउड से आपकी सभी रचनाएँ ताज़ा हो गईं ✓");
  });
};

function openManchSub(sub) {
  state.manchSub = sub || "events";
  window.__kcPreserveManchSub = state.manchSub;
  window.__kcOpeningManchDirectSub = true;
  persistCurrentViewState();
  switchTab("manch");
  window.__kcOpeningManchDirectSub = false;
  window.__kcPreserveManchSub = "";
  setManchSub(state.manchSub);
}

var KC_MANCH_TITLES = {
  studio: "🎙️ चौपाल स्टूडियो प्रो",
  matra: "⚖️ अरूज़ व छंद गणक",
  videos: "🎬 वीडियो एवं लाइव मंच",
  events: "📅 आगामी साहित्यिक कार्यक्रम",
  competition: "🏆 स्वरचित काव्यपाठ प्रतियोगिता",
  ebooks: "📚 ई-पुस्तक लाइब्रेरी",
  antakshari: "🔤 काव्य अंताक्षरी"
};

window.kcCloseManchSection = function() {
  state.manchView = "hub";
  if (typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
    window.kcExitAllStudioOverlaysAndChrome(true);
  }
  if (typeof window.kcEnsureLiveRelaySync === "function") {
    window.kcEnsureLiveRelaySync(false);
  }
  var hub = document.getElementById("kc-manch-hub-home");
  var bar = document.getElementById("kc-manch-detail-bar");
  if (hub) hub.style.display = "block";
  if (bar) bar.style.display = "none";
  document.querySelectorAll(".manch-pane").forEach(function(p) { p.style.display = "none"; });
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.kcOpenManchSection = function(sub) {
  setManchSub(sub || "studio");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

function setManchSub(sub) {
  state.manchSub = sub || "events";
  state.manchView = "detail";
  if (typeof window.kcEnsureLiveRelaySync === "function") {
    window.kcEnsureLiveRelaySync(state.manchSub === "videos" || state.manchSub === "studio");
  }
  var hub = document.getElementById("kc-manch-hub-home");
  var bar = document.getElementById("kc-manch-detail-bar");
  var ttl = document.getElementById("kc-manch-detail-title");
  if (hub) hub.style.display = "none";
  if (bar) bar.style.display = "flex";
  if (ttl) ttl.textContent = KC_MANCH_TITLES[state.manchSub] || "🎭 चौपाल मंच";

  var tabManch = document.getElementById("tab-manch");
  if (tabManch && state.manchSub === "studio" && !document.getElementById("manch-studio")) {
    var studioDiv = document.createElement("div");
    studioDiv.id = "manch-studio";
    studioDiv.className = "manch-pane";
    studioDiv.style.display = "none";
    tabManch.appendChild(studioDiv);
  }
  if (state.manchSub !== "studio") {
    if (typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
      window.kcExitAllStudioOverlaysAndChrome(true);
    } else {
      document.body.classList.remove("kc-studio-fs-active");
      var bnav = document.querySelector(".bottom-nav");
      if (bnav) bnav.style.display = "";
      if (window.chaupalStudioState) {
        window.chaupalStudioState.liveFullscreen = false;
        window.chaupalStudioState.guestFullscreen = false;
        window.chaupalStudioState.cleanFocus = false;
      }
    }
  }
  document.querySelectorAll(".manch-pane").forEach(function(p) { p.style.display = "none"; });
  var target = document.getElementById("manch-" + state.manchSub);
  if (target) target.style.display = "block";
  if (state.manchSub === "studio" && typeof window.openChaupalStudioNow === "function") {
    window.openChaupalStudioNow();
    return;
  }
  renderManchHub();
}

function getUnreadNotificationsCount() {
  var myEmail = (state.currentUser && state.currentUser.email) || "";
  return state.notifications.filter(function(n) {
    if (n.targetEmail && n.targetEmail !== myEmail) return false;
    return state.readNotifIds.indexOf(n.id) === -1;
  }).length;
}

var SAHITYAKAR_BIRTHDAYS = [
  { m: 1, d: 4, name: "गोपाल दास 'नीरज'", era: "1925–2018", note: "गीतकार एवं कवि", line: "कारवाँ गुज़र गया, गुबार देखते रहे,\nहम खड़े-खड़े यहाँ, बहार देखते रहे।" },
  { m: 1, d: 11, name: "राहुल द्विवेदी 'स्मित'", era: "जन्मतिथि विशेष", note: "संस्थापक — काव्य चौपाल", line: "साँझ की मैं देहरी पर प्राण देकर जा रहा था,\nरात्रि के सूने प्रहर में प्राण लेकर आ गये तुम।" },
  { m: 2, d: 17, name: "सूर्यकांत त्रिपाठी 'निराला'", era: "1899–1961", note: "छायावाद के शलाका पुरुष", line: "वर दे, वीणावादिनी वर दे!\nप्रिय स्वतंत्र रव अमृत मंत्र नव भारत में भर दे।" },
  { m: 3, d: 26, name: "महादेवी वर्मा", era: "1907–1987", note: "आधुनिक मीरा • छायावाद कवयित्री", line: "मैं नीर भरी दुख की बदली,\nस्पंदन में चिर निस्पंद बसा।" },
  { m: 5, d: 15, name: "रसखान", era: "भक्ति व प्रेम कवि", line: "मानुष हौं तो वही रसखानि बसौं ब्रज गोकुल गाँव के ग्वारन।" },
  { m: 7, d: 31, name: "मुंशी प्रेमचंद", era: "1880–1936", note: "कथा सम्राट", line: "साहित्य समाज का दर्पण नहीं, बल्कि उसके आगे चलने वाली मशाल है।" },
  { m: 8, d: 5, name: "शिवमंगल सिंह 'सुमन'", era: "1915–2002", note: "ओज व प्रगतिशील कवि", line: "हम पंछी उन्मुक्त गगन के,\nपिंजरबद्ध न गा पाएँगे।" },
  { m: 8, d: 29, name: "भगवतीचरण वर्मा", era: "1903–1981", note: "कवि व उपन्यासकार", line: "हम दीवानों की क्या हस्ती, हैं आज यहाँ कल वहाँ चले।" },
  { m: 9, d: 23, name: "रामधारी सिंह 'दिनकर'", era: "1908–1974", note: "राष्ट्रकवि", line: "जब नाश मनुज पर छाता है,\nपहले विवेक मर जाता है।" },
  { m: 10, d: 11, name: "अल्लामा इक़बाल", era: "1877–1938", note: "शायर", line: "सारे जहाँ से अच्छा, हिन्दोस्ताँ हमारा,\nहम बुलबुलें हैं इसकी, यह गुलिस्ताँ हमारा।" },
  { m: 11, d: 9, name: "अल्लामा इक़बाल (स्मृति/जयंती)", era: "उर्दू-हिंदी शायर", line: "सितारों से आगे जहाँ और भी हैं,\nअभी इश्क़ के इम्तिहाँ और भी हैं।" },
  { m: 11, d: 27, name: "हरिवंशराय बच्चन", era: "1907–2003", note: "हालावाद के प्रवर्तक", line: "अग्निपथ! अग्निपथ! अग्निपथ!\nवृक्ष हों भले खड़े, हों घने, हों बड़े।" },
  { m: 12, d: 25, name: "अटल बिहारी वाजपेयी", era: "1924–2018", note: "कवि एवं राजनेता", line: "हार नहीं मानूँगा, रार नहीं ठानूँगा,\nकाल के कपाल पर लिखता मिटाता हूँ।" }
];

var jayantiIndex = 0;
var jayantiCardDataUrl = "";
var autoBirthdayNotifiedKey = "";

function getTodaySahityakarBirthdays() {
  var now = new Date();
  var m = now.getMonth() + 1;
  var d = now.getDate();
  var matches = [];
  var hiMonths = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
  var mName = hiMonths[now.getMonth()];
  var dayNum = String(d);
  var matchesHindiDate = function(dateStr) {
    var s = String(dateStr || "").trim();
    if (!s || s.indexOf(mName) === -1) return false;
    var re = new RegExp("(^|[^0-9०-९])0?" + dayNum + "([^0-9०-९]|$)");
    return re.test(s);
  };
  (state.poets || []).forEach(function(pt) {
    if (pt.death && matchesHindiDate(pt.death)) {
      matches.push({
        name: pt.name,
        sub: "पुण्यतिथि पर सादर नमन एवं भावपूर्ण श्रद्धांजलि 🕯️" + ((pt.birth || pt.death) ? (" (" + (pt.birth || "") + " – " + pt.death + ")") : ""),
        line: pt.quote || "आपकी कालजयी रचनाएँ और साहित्यिक साधना सदैव हमारा पथ आलोकित करती रहेंगी। विनम्र श्रद्धांजलि।",
        isMember: true,
        isTributeDeath: true
      });
    }
  });
  SAHITYAKAR_BIRTHDAYS.forEach(function(item) {
    if (item.m === m && item.d === d) {
      if (!matches.some(function(x) { return x.name === item.name; })) {
        matches.push({
          name: item.name,
          sub: item.note + (item.era ? (" • " + item.era) : ""),
          line: item.line,
          isMember: false
        });
      }
    }
  });
  (state.poets || []).forEach(function(pt) {
    if (pt.birth && matchesHindiDate(pt.birth)) {
      if (!matches.some(function(x) { return x.name === pt.name; })) {
        var isLate = !!(pt.death && pt.death.trim());
        matches.push({
          name: pt.name,
          sub: isLate
            ? ("जन्म-जयंती पर सादर नमन एवं श्रद्धांजलि 🪔 (" + pt.birth + " – " + pt.death + ")")
            : "काव्य चौपाल परिवार • जन्मदिन की हार्दिक शुभकामनाएँ 🎂",
          line: pt.quote || (isLate
            ? "आपकी अमर लेखनी और साहित्यिक योगदान को जन्म-जयंती पर शत-शत नमन।"
            : "जन्मदिन के पावन अवसर पर आपकी लेखनी नित्य नए भावों व कीर्तिमानों से आलोकित रहे।"),
          isMember: true,
          isTributeDeath: isLate
        });
      }
    }
  });
  if (!matches.length) {
    var fallback = SAHITYAKAR_BIRTHDAYS[(m * 31 + d) % SAHITYAKAR_BIRTHDAYS.length];
    matches.push({
      name: fallback.name,
      sub: "साहित्यकार स्मरण • " + fallback.note + (fallback.era ? (" (" + fallback.era + ")") : ""),
      line: fallback.line,
      isMember: false,
      isFeaturedTribute: true
    });
  }
  return matches;
}

window.kcGetAppShareUrl = function() {
  try {
    if (window.state && state.settings && state.settings.appShareUrl && String(state.settings.appShareUrl).trim()) {
      var u = String(state.settings.appShareUrl).trim();
      if (typeof window.kcIsDeadLegacyShareUrl === "function" ? !window.kcIsDeadLegacyShareUrl(u) : (u.indexOf("kavya-chaupal.web.app") === -1)) {
        return u;
      }
    }
    var loc = window.location && window.location.origin ? String(window.location.origin) : "";
    if (loc && loc.indexOf("https://") === 0 && !/localhost|127\.0\.0\.1|kavya-chaupal\.web\.app/i.test(loc)) {
      return loc;
    }
  } catch (e) {}
  return window.KC_DEEP_LINK_BASE || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
};

window.kcDataUrlToBlob = function(dataUrl) {
  try {
    var sD = String(dataUrl || "");
    var bPos = sD.indexOf(";base64,");
    var hdr = bPos !== -1 ? sD.slice(0, bPos + 7) : sD.split(",")[0];
    var payloadB64 = bPos !== -1 ? sD.slice(bPos + 8) : (sD.indexOf(",") !== -1 ? sD.slice(sD.lastIndexOf(",") + 1) : "");
    var mimeMatch = (hdr || "").match(/:(.*?);/);
    var mime = (mimeMatch && mimeMatch[1]) || "image/jpeg";
    var bin = atob(payloadB64);
    var len = bin.length;
    var u8 = new Uint8Array(len);
    for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: mime });
  } catch (e) {
    return null;
  }
};

// UNIVERSAL ZERO-FAIL IMAGE DOWNLOADER (Works in Android Capacitor APK, OTA WebView, and Desktop/Mobile Browsers!)
window.kcOpenCardSaveFallbackSheet = function(dataUrl, fileName, shareTitle, shareText) {
  try {
    var old = document.getElementById("kc-hd-save-sheet");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "kc-hd-save-sheet";
    ov.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(12,4,8,0.88);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
    ov.innerHTML =
      '<div style="width:100%;max-width:400px;background:#FFF9EE;color:#2B070C;border-radius:20px;padding:16px;border:2px solid #D97706;text-align:center;max-height:92vh;overflow-y:auto;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
          '<strong style="font-size:14.5px;color:#7B1620;">📥 HD कार्ड फ़ोन में सेव करें</strong>' +
          '<button type="button" id="kc-hds-close" style="border:none;background:#FDE68A;color:#451A03;border-radius:999px;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        '<img src="' + dataUrl + '" alt="HD कार्ड" style="width:100%;max-height:52vh;object-fit:contain;border-radius:14px;border:2px solid #D97706;margin-bottom:10px;background:#1A0408;" />' +
        '<div style="font-size:12px;line-height:1.55;color:#5A2312;background:#FEF3C7;border:1px solid #F59E0B;border-radius:12px;padding:9px 10px;margin-bottom:10px;text-align:left;">' +
          '<strong>ℹ️ गैलरी में 1-क्लिक सेव हेतु ज़रूरी सूचना:</strong><br>' +
          'सीधे फ़ोन गैलरी (<code>Pictures/KavyaChaupal</code>) में 1-क्लिक सेव करने हेतु कृपया ऐप का नवीनतम संस्करण अपडेट करें। अभी आप नीचे से सीधे साझा कर सकते हैं।' +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" id="kc-hds-wa" style="padding:9px 14px;border-radius:12px;border:none;background:#15803D;color:#FFF;font-size:12.5px;font-weight:800;cursor:pointer;">📲 WhatsApp पर भेजें</button>' +
          '<button type="button" id="kc-hds-ok" style="padding:9px 14px;border-radius:12px;border:1.5px solid #D97706;background:#FFF;color:#7B1620;font-size:12.5px;font-weight:800;cursor:pointer;">ठीक है</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    var c1 = ov.querySelector("#kc-hds-close");
    var c2 = ov.querySelector("#kc-hds-ok");
    var wBtn = ov.querySelector("#kc-hds-wa");
    if (c1) c1.onclick = function() { ov.remove(); };
    if (c2) c2.onclick = function() { ov.remove(); };
    if (wBtn) wBtn.onclick = function() {
      ov.remove();
      window.open("https://wa.me/?text=" + encodeURIComponent(shareText || ("🪔 काव्य चौपाल ऐप: " + window.kcGetAppShareUrl())), "_blank");
    };
  } catch (e) {}
};

// UNIVERSAL ZERO-LIE IMAGE DOWNLOADER (Native Android Gallery MediaStore + Honest Fallback!)
window.kcDownloadImageDataUrl = function(dataUrl, fileName, shareTitle, shareText) {
  if (!dataUrl || typeof dataUrl !== "string") {
    if (typeof showToast === "function") showToast("⚠️ पहले कार्ड तैयार करें");
    return Promise.resolve(false);
  }
  if ((dataUrl.indexOf("blob:") === 0 || dataUrl.indexOf("http") === 0) && typeof window.kcResolveImageToDataUrl === "function") {
    return window.kcResolveImageToDataUrl(dataUrl).then(function(resolved) {
      if (!resolved) { if (typeof showToast === "function") showToast("⚠️ चित्र डेटा तैयार नहीं हो सका"); return false; }
      return window.kcDownloadImageDataUrl(resolved, fileName, shareTitle, shareText);
    });
  }
  var safeName = String(fileName || ("kavya_chaupal_card_" + Date.now() + ".jpg")).replace(/[^a-zA-Z0-9._-]/g, "_");
  var isPng = dataUrl.indexOf("data:image/png") === 0 || /\.png$/i.test(safeName);
  var mime = isPng ? "image/png" : "image/jpeg";

  // PATH 1: Native Android MediaStore Gallery Bridge (Saves straight to Pictures/KavyaChaupal!)
  try {
    if (window.KCAndroidMedia && typeof window.KCAndroidMedia.saveImageBase64 === "function") {
      var savedPath = window.KCAndroidMedia.saveImageBase64(dataUrl, safeName, mime);
      if (savedPath && String(savedPath).indexOf("OK:") === 0) {
        if (typeof showToast === "function") showToast("✅ HD कार्ड फ़ोन की गैलरी (Pictures/KavyaChaupal) में सेव हो गया ✨");
        return Promise.resolve(true);
      } else if (savedPath) {
        if (typeof showToast === "function") showToast("⚠️ गैलरी सेव त्रुटि: " + String(savedPath).slice(0, 60));
      }
    }
  } catch (e) {}

  var blob = window.kcDataUrlToBlob(dataUrl);
  var isNativeCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  // PATH 2: Android Capacitor WebView without new APK -> try Web Share API with file, else show honest instruction modal (NEVER fake download toast!)
  if (isNativeCap) {
    if (blob && typeof File !== "undefined" && navigator.share) {
      try {
        var fObj = new File([blob], safeName, { type: mime });
        if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
          return navigator.share({
            files: [fObj],
            title: shareTitle || "काव्य चौपाल • HD शुभकामना कार्ड",
            text: shareText || ""
          }).then(function() {
            if (typeof showToast === "function") showToast("✅ HD कार्ड साझा / सेव हो गया ✨");
            return true;
          }).catch(function(err) {
            if (err && err.name === "AbortError") return false;
            window.kcOpenCardSaveFallbackSheet(dataUrl, safeName, shareTitle, shareText);
            return false;
          });
        }
      } catch (e) {}
    }
    window.kcOpenCardSaveFallbackSheet(dataUrl, safeName, shareTitle, shareText);
    return Promise.resolve(false);
  }

  // PATH 3: Standard Web / Mobile Browser Blob Download (only works in Chrome/Safari, NOT Android WebView)
  try {
    var dlUrl = blob ? URL.createObjectURL(blob) : dataUrl;
    var a = document.createElement("a");
    a.href = dlUrl;
    a.download = safeName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      try { document.body.removeChild(a); } catch (e) {}
      if (blob) { try { URL.revokeObjectURL(dlUrl); } catch (e) {} }
    }, 1800);
    if (typeof showToast === "function") showToast("⬇️ HD कार्ड डाउनलोड हो गया ✓");
    return Promise.resolve(true);
  } catch (e) {
    window.kcOpenCardSaveFallbackSheet(dataUrl, safeName, shareTitle, shareText);
    return Promise.resolve(false);
  }
};

// UNIVERSAL SHARE HD IMAGE + TEXT + APP LINK (Native Android Intent + Web Share Fallback!)
window.kcShareImageCardWithText = function(dataUrl, fileName, title, text) {
  var safeName = String(fileName || ("kavya_chaupal_wish_" + Date.now() + ".jpg")).replace(/[^a-zA-Z0-9._-]/g, "_");
  // PATH 1: Native Android Share Sheet with real JPG Image + Wish + App Link!
  try {
    if (dataUrl && window.KCAndroidMedia && typeof window.KCAndroidMedia.shareImageBase64 === "function") {
      var res = window.KCAndroidMedia.shareImageBase64(dataUrl, safeName, title || "काव्य चौपाल शुभकामना कार्ड", text || "");
      if (res && String(res).indexOf("OK:") === 0) {
        return Promise.resolve(true);
      }
    }
  } catch (e) {}

  // PATH 2: Web Share API (if supported with files)
  var blob = dataUrl ? window.kcDataUrlToBlob(dataUrl) : null;
  if (blob && typeof File !== "undefined" && navigator.share) {
    try {
      var fObj = new File([blob], safeName, { type: blob.type || "image/jpeg" });
      if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
        return navigator.share({
          files: [fObj],
          title: title || "काव्य चौपाल शुभकामना कार्ड",
          text: text || ""
        }).then(function() { return true; }).catch(function() { return false; });
      }
    } catch (e) {}
  }
  if (navigator.share) {
    return navigator.share({ title: title || "काव्य चौपाल", text: text || "" }).then(function() { return true; }).catch(function() { return false; });
  }
  return Promise.resolve(false);
};

// Global click interceptor: makes ALL <a download> buttons for data:image/* across the entire app work smoothly on Android WebView!
if (!window.__kcGlobalImgDownloadBound) {
  window.__kcGlobalImgDownloadBound = true;
  document.addEventListener("click", function(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[download]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("data:image/") === 0) {
      ev.preventDefault();
      var fn = a.getAttribute("download") || ("kavya_chaupal_" + Date.now() + ".jpg");
      window.kcDownloadImageDataUrl(href, fn, "काव्य चौपाल • HD चित्र", "🪔 काव्य चौपाल: " + window.kcGetAppShareUrl());
    }
  });
}

function kcLoadCanvasImageSafe(src, timeoutMs) {
  return new Promise(function(resolve) {
    if (!src || typeof src !== "string" || !src.trim()) { resolve(null); return; }
    var cleanSrc = src.trim();
    var isLocalLogo = (cleanSrc === "./icon-512.png" || cleanSrc === "icon-512.png" || /\/icon-512\.png(?:\?|$)/i.test(cleanSrc));
    var settled = false;
    var retried = false;
    var img = new Image();
    if (cleanSrc.indexOf("data:") !== 0) img.crossOrigin = "anonymous";
    var tid = setTimeout(function() { if (!settled) { settled = true; resolve(null); } }, timeoutMs || 2400);
    img.onload = function() { clearTimeout(tid); if (!settled) { settled = true; resolve(img); } };
    img.onerror = function() {
      if (!retried && isLocalLogo && window.KC_LOGO_FALLBACK_DATA_URL) {
        retried = true;
        img.crossOrigin = null;
        img.src = window.KC_LOGO_FALLBACK_DATA_URL;
        return;
      }
      clearTimeout(tid);
      if (!settled) { settled = true; resolve(null); }
    };
    img.src = cleanSrc;
  });
}

function kcDrawRoundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function kcWrapTextLines(ctx, text, maxW, maxLines) {
  var paragraphs = String(text || "").split(/\n+/);
  var out = [];
  for (var p = 0; p < paragraphs.length; p++) {
    var para = paragraphs[p].trim();
    if (!para) continue;
    var words = para.split(/\s+/);
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? (cur + " " + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        out.push(cur);
        cur = words[i];
        if (out.length >= maxLines) return out;
      } else {
        cur = test;
      }
    }
    if (cur && out.length < maxLines) out.push(cur);
    if (out.length >= maxLines) return out;
  }
  return out;
}


function kcHarmonizePortraitToBackdrop(portraitImg, targetSize, bgHexInner, bgHexOuter) {
  try {
    var sz = targetSize || 340;
    var oc = document.createElement("canvas");
    oc.width = sz;
    oc.height = sz;
    var octx = oc.getContext("2d");

    // Draw face-centered portrait first
    var iw = portraitImg.naturalWidth || sz;
    var ih = portraitImg.naturalHeight || sz;
    var side = Math.min(iw, ih);
    var sx = (iw - side) / 2;
    var sy = Math.max(0, (ih - side) * 0.20);
    octx.drawImage(portraitImg, sx, sy, side, side, 0, 0, sz, sz);

    // Attempt pixel-level perimeter flood-fill background chroma replacement (protects face/body!)
    var imgData = null;
    try { imgData = octx.getImageData(0, 0, sz, sz); } catch (eCors) { imgData = null; }

    var parseHex = function(hx) {
      var h = String(hx || "#5B1118").replace("#", "");
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      var n = parseInt(h, 16) || 0x5B1118;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    var cIn = parseHex(bgHexInner);
    var cOut = parseHex(bgHexOuter);

    if (imgData && imgData.data) {
      var d = imgData.data;
      // Sample perimeter background swatches (top-left, top-right, left-mid, right-mid)
      var samples = [];
      var pts = [
        [8, 8], [sz - 9, 8], [8, Math.floor(sz * 0.25)], [sz - 9, Math.floor(sz * 0.25)],
        [Math.floor(sz * 0.16), 8], [Math.floor(sz * 0.84), 8],
        [8, Math.floor(sz * 0.50)], [sz - 9, Math.floor(sz * 0.50)]
      ];
      for (var pi = 0; pi < pts.length; pi++) {
        var idx0 = (pts[pi][1] * sz + pts[pi][0]) * 4;
        samples.push([d[idx0], d[idx0 + 1], d[idx0 + 2]]);
      }

      // Compute tightest dominant cluster among perimeter samples (ignores outlier corners)
      var bestCluster = samples[0], bestCount = 0;
      for (var a = 0; a < samples.length; a++) {
        var cnt = 0;
        for (var b = 0; b < samples.length; b++) {
          var dr = samples[a][0] - samples[b][0];
          var dg = samples[a][1] - samples[b][1];
          var db = samples[a][2] - samples[b][2];
          if ((dr * dr + dg * dg + db * db) < 4200) cnt++;
        }
        if (cnt > bestCount) { bestCount = cnt; bestCluster = samples[a]; }
      }

      // Protect human skin tones so warm beige backgrounds never eat face/neck
      var isLikelySkin = function(r, g, b) {
        return r > 95 && g > 45 && b > 25 && r > g && r > b && (r - Math.min(g, b)) > 16 && Math.abs(r - g) > 10;
      };

      // Flood-fill ONLY from outer edges inward so interior clothing is NEVER touched!
      var visited = new Uint8Array(sz * sz);
      var bgMask = new Float32Array(sz * sz); // 0 = subject, 1 = full background
      var q = new Int32Array(sz * sz);
      var qh = 0, qt = 0;

      var pushSeed = function(x, y) {
        var p = y * sz + x;
        if (visited[p]) return;
        visited[p] = 1;
        q[qt++] = p;
      };
      for (var x = 0; x < sz; x += 2) { pushSeed(x, 0); pushSeed(x, 1); }
      for (var y = 0; y < Math.floor(sz * 0.84); y += 2) { pushSeed(0, y); pushSeed(sz - 1, y); }

      var br0 = bestCluster[0], bg0 = bestCluster[1], bb0 = bestCluster[2];
      // Higher tolerance for vivid blue/green/cyan studio backdrops (like bright blue curtains!)
      var isVividStudioBg = (bb0 > br0 + 28 && bb0 > 90) || (bg0 > br0 + 28 && bg0 > 90);
      var hardTolSq = isVividStudioBg ? 11500 : 5200;
      var softTolSq = isVividStudioBg ? 18500 : 8800;

      var cx = sz * 0.5, cy = sz * 0.44;
      while (qh < qt) {
        var p = q[qh++];
        var px = p % sz;
        var py = (p - px) / sz;
        var off = p * 4;
        var r = d[off], g = d[off + 1], b = d[off + 2];

        // Protect central face oval strictly!
        var fx = (px - cx) / (sz * 0.22);
        var fy = (py - cy) / (sz * 0.27);
        if ((fx * fx + fy * fy) < 1.0 && isLikelySkin(r, g, b)) continue;

        var dr = r - br0, dg = g - bg0, db = b - bb0;
        var distSq = dr * dr + dg * dg + db * db;
        // Also match darker/lighter shades of the same blue/green curtain!
        var isBlueShade = isVividStudioBg && (bb0 > br0 + 28) && (b > r + 24) && (b > 65);
        var isGreenShade = isVividStudioBg && (bg0 > br0 + 28) && (g > r + 24) && (g > 65);

        if (distSq <= hardTolSq || isBlueShade || isGreenShade) {
          bgMask[p] = 1.0;
          if (px > 0 && !visited[p - 1]) { visited[p - 1] = 1; q[qt++] = p - 1; }
          if (px + 1 < sz && !visited[p + 1]) { visited[p + 1] = 1; q[qt++] = p + 1; }
          if (py > 0 && !visited[p - sz]) { visited[p - sz] = 1; q[qt++] = p - sz; }
          if (py + 1 < sz && !visited[p + sz]) { visited[p + sz] = 1; q[qt++] = p + sz; }
        } else if (distSq <= softTolSq && !isLikelySkin(r, g, b)) {
          bgMask[p] = Math.max(0.25, 1.0 - (distSq - hardTolSq) / (softTolSq - hardTolSq));
        }
      }

      // 1-pass soft feather on bgMask edges for natural anti-aliased hair/shoulder edge
      var smoothMask = new Float32Array(sz * sz);
      for (var yy = 1; yy < sz - 1; yy++) {
        for (var xx = 1; xx < sz - 1; xx++) {
          var idx = yy * sz + xx;
          var avg = (bgMask[idx] * 4 + bgMask[idx - 1] + bgMask[idx + 1] + bgMask[idx - sz] + bgMask[idx + sz]) / 8;
          smoothMask[idx] = avg;
        }
      }

      // Blend detected background seamlessly into harmonious Kavya Chaupal radial studio glow
      for (var y2 = 0; y2 < sz; y2++) {
        for (var x2 = 0; x2 < sz; x2++) {
          var p2 = y2 * sz + x2;
          var m = smoothMask[p2];
          if (m <= 0.02) continue;
          var dx = (x2 - sz * 0.5) / (sz * 0.5);
          var dy = (y2 - sz * 0.42) / (sz * 0.5);
          var radT = Math.min(1, Math.sqrt(dx * dx + dy * dy));
          var tr = cIn[0] + (cOut[0] - cIn[0]) * radT;
          var tg = cIn[1] + (cOut[1] - cIn[1]) * radT;
          var tb = cIn[2] + (cOut[2] - cIn[2]) * radT;
          var o2 = p2 * 4;
          d[o2]     = Math.round(d[o2]     * (1 - m) + tr * m);
          d[o2 + 1] = Math.round(d[o2 + 1] * (1 - m) + tg * m);
          d[o2 + 2] = Math.round(d[o2 + 2] * (1 - m) + tb * m);
        }
      }
      octx.putImageData(imgData, 0, 0);
    }

    // Soft radial vignette halo around outer 12% so portrait integrates effortlessly into the poster
    var vig = octx.createRadialGradient(sz / 2, sz * 0.46, sz * 0.36, sz / 2, sz / 2, sz * 0.52);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(" + cOut[0] + "," + cOut[1] + "," + cOut[2] + ",0.65)");
    octx.fillStyle = vig;
    octx.fillRect(0, 0, sz, sz);
    return oc;
  } catch (e) {
    return null;
  }
}

function kcDrawLogoCrestHeader(ctx, W, yCenter, logoImg, titleColor, subColor, dateBadge) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  var logoY = yCenter;
  if (logoImg && logoImg.naturalWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 44, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, W / 2 - 44, logoY - 44, 88, 88);
    ctx.restore();
    ctx.strokeStyle = titleColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 45, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = titleColor;
  ctx.font = "700 42px 'Yatra One', serif";
  ctx.fillText((window.state && state.settings && state.settings.appName) || "काव्य चौपाल", W / 2, logoY + 78);
  if (dateBadge) {
    ctx.fillStyle = subColor;
    ctx.font = "700 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(dateBadge, W / 2, logoY + 114);
  }
}

function kcDrawPoeticLinesCentered(ctx, text, cx, boxY, boxH, maxW, maxFontPx, color) {
  var rawLines = String(text || "").split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
  if (!rawLines.length) rawLines = ["शब्दों में जीवन और सृजन में सौंदर्य रहे।"];
  if (rawLines.length > 4) rawLines = rawLines.slice(0, 4);

  var fs = maxFontPx || 32;
  while (fs > 20) {
    ctx.font = "600 " + fs + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
    var fitsAll = true;
    for (var i = 0; i < rawLines.length; i++) {
      if (ctx.measureText(rawLines[i]).width > maxW) { fitsAll = false; break; }
    }
    if (fitsAll) break;
    fs -= 1.5;
  }
  ctx.font = "600 " + fs + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  var step = Math.round(fs * 1.62);
  var totalH = (rawLines.length - 1) * step;
  var startY = boxY + (boxH - totalH) / 2;
  rawLines.forEach(function(ln, idx) {
    ctx.fillText(ln, cx, startY + idx * step);
  });
}

function kcPaintRoyalGreetingCanvas(person, themeId, portraitImg, logoImg) {
  var canvas = document.getElementById("bday-canvas");
  if (!canvas || !person) return "";
  var W = 1080, H = 1350;
  canvas.width = W;
  canvas.height = H;
  var ctx = canvas.getContext("2d");

  var isDeath = !!person.isTributeDeath;
  var isDeceasedLegend = !!(isDeath || (person.death && String(person.death).trim()) || /\b(18|19|20)\d{2}\s*[–-]\s*(18|19|20)\d{2}\b/.test(String(person.sub || "") + " " + String(person.city || "")));
  var hasRealPhoto = !!(portraitImg && portraitImg.naturalWidth > 0);
  var crestHeaderLogo = hasRealPhoto ? logoImg : null;
  var wishHeadlineShort = isDeath ? "विनम्र श्रद्धांजलि एवं सादर नमन" : (isDeceasedLegend ? "साहित्यकार जयंती पर सादर नमन" : "जन्मदिन की हार्दिक मंगलकामनाएँ");
  var wishHeadlineLine1 = isDeath ? "विनम्र" : (isDeceasedLegend ? "जन्म-जयंती पर" : "जन्मदिन की");
  var wishHeadlineLine2 = isDeath ? "श्रद्धांजलि" : (isDeceasedLegend ? "सादर नमन!" : "मंगलकामनाएँ!");
  var wishSubLine1 = isDeath ? "आपकी कालजयी रचनाएँ सदैव" : (isDeceasedLegend ? "आपकी कालजयी कृतियाँ सदैव" : "ईश्वर आपको उत्तम स्वास्थ्य, दीर्घायु व");
  var wishSubLine2 = isDeath ? "साहित्य-जगत को आलोकित करेंगी।" : (isDeceasedLegend ? "हिंदी साहित्य को आलोकित करती रहेंगी।" : "यशस्वी काव्य-साधना प्रदान करें।");
  var footerSign = isDeceasedLegend ? "सादर नमन — काव्य चौपाल साहित्य परिवार" : "सादर मंगलकामनाएँ — काव्य चौपाल परिवार";
  var aliasMap = {
    royal_velvet: "logo_darbar",
    swarna_diya: "swarna_pandulipi",
    chandni_mehfil: "kavya_sandhya",
    kesariya_utsav: "suryoday_gaurav",
    chandan_kashi: "pushpa_toran",
    sindoori_shringaar: "rajasi_makhmal",
    sanjh_mehfil: "kavya_sandhya"
  };
  var rawTh = themeId || window.kcBdayCardTheme || "logo_darbar";
  var th = isDeath ? "serenity" : (aliasMap[rawTh] || rawTh);

  var nowObj = new Date();
  var hiMNames = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितम्बर","अक्टूबर","नवम्बर","दिसम्बर"];
  var dateStr = person.isTodaySpecial
    ? ("✦ " + nowObj.getDate() + " " + hiMNames[nowObj.getMonth()] + " • साहित्यिक जन्मोत्सव ✦")
    : ("✦ साहित्यकार विशेष स्मरण ✦");
  var poetName = String(person.name || "रचनाकार").trim();
  var cityLine = String(person.city || person.sub || "काव्य चौपाल परिवार").replace(/•\s*जन्मदिन.*$/i, "").trim();
  var cleanUrlDisp = (typeof window.kcGetAppShareUrl === "function" ? window.kcGetAppShareUrl() : "kavya-chaupal-push.ashmitdwivedi01.workers.dev/open").replace(/^https?:\/\//i, "");

  var drawPortraitMedallion = function(cx, cy, r, bgIn, bgOut, ringColor1, ringColor2) {
    ctx.save();
    var halo = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r + 34);
    halo.addColorStop(0, "rgba(216, 168, 85, 0.34)");
    halo.addColorStop(1, "rgba(216, 168, 85, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (portraitImg && portraitImg.naturalWidth > 0) {
      var hCvs = kcHarmonizePortraitToBackdrop(portraitImg, Math.round(r * 2), bgIn, bgOut);
      if (hCvs) {
        ctx.drawImage(hCvs, cx - r, cy - r, r * 2, r * 2);
      } else {
        var iw = portraitImg.naturalWidth, ih = portraitImg.naturalHeight;
        var side = Math.min(iw, ih);
        ctx.drawImage(portraitImg, (iw - side) / 2, Math.max(0, (ih - side) * 0.2), side, side, cx - r, cy - r, r * 2, r * 2);
      }
    } else if (isDeath) {
      // MUSEUM-GRADE SACRED GOLDEN DIYA & PEARL LOTUS TRIBUTE MEDALLION (ZERO ugly 2-letter initials!)
      var tBg = ctx.createRadialGradient(cx, cy - r * 0.15, 10, cx, cy, r);
      tBg.addColorStop(0, "#5C121D");
      tBg.addColorStop(0.58, "#2E070E");
      tBg.addColorStop(1, "#140306");
      ctx.fillStyle = tBg;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      var flGlow = ctx.createRadialGradient(cx, cy - r * 0.18, 4, cx, cy - r * 0.12, r * 0.72);
      flGlow.addColorStop(0, "rgba(255, 241, 178, 0.86)");
      flGlow.addColorStop(0.4, "rgba(235, 168, 39, 0.34)");
      flGlow.addColorStop(1, "rgba(235, 168, 39, 0)");
      ctx.fillStyle = flGlow;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.12, r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(247, 220, 139, 0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2); ctx.stroke();

      for (var pi = -2; pi <= 2; pi++) {
        ctx.save();
        ctx.translate(cx, cy + r * 0.36);
        ctx.rotate(pi * 0.30);
        var petG = ctx.createLinearGradient(0, -r * 0.34, 0, 12);
        petG.addColorStop(0, "rgba(255, 250, 238, 0.94)");
        petG.addColorStop(1, "rgba(243, 212, 126, 0.56)");
        ctx.fillStyle = petG;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.quadraticCurveTo(r * 0.18, -r * 0.18, 0, -r * 0.34);
        ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, 6);
        ctx.fill();
        ctx.restore();
      }

      var bowlG = ctx.createLinearGradient(cx - r * 0.44, cy + r * 0.08, cx + r * 0.44, cy + r * 0.36);
      bowlG.addColorStop(0, "#B46708");
      bowlG.addColorStop(0.45, "#F7DC8B");
      bowlG.addColorStop(1, "#9E5606");
      ctx.fillStyle = bowlG;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.42, cy + r * 0.12);
      ctx.quadraticCurveTo(cx, cy + r * 0.46, cx + r * 0.42, cy + r * 0.12);
      ctx.quadraticCurveTo(cx, cy + r * 0.22, cx - r * 0.42, cy + r * 0.12);
      ctx.closePath();
      ctx.fill();

      var flOuter = ctx.createLinearGradient(cx, cy - r * 0.52, cx, cy + r * 0.10);
      flOuter.addColorStop(0, "#FFFDF0");
      flOuter.addColorStop(0.45, "#FCD34D");
      flOuter.addColorStop(1, "#D97706");
      ctx.fillStyle = flOuter;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.52);
      ctx.bezierCurveTo(cx + r * 0.22, cy - r * 0.16, cx + r * 0.18, cy + r * 0.12, cx, cy + r * 0.14);
      ctx.bezierCurveTo(cx - r * 0.18, cy + r * 0.12, cx - r * 0.22, cy - r * 0.16, cx, cy - r * 0.52);
      ctx.fill();
      ctx.fillStyle = "#FFFDF7";
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.30);
      ctx.bezierCurveTo(cx + r * 0.09, cy - r * 0.08, cx + r * 0.07, cy + r * 0.08, cx, cy + r * 0.10);
      ctx.bezierCurveTo(cx - r * 0.07, cy + r * 0.08, cx - r * 0.09, cy - r * 0.08, cx, cy - r * 0.30);
      ctx.fill();

      ctx.fillStyle = "rgba(58, 10, 16, 0.88)";
      ctx.fillRect(cx - r, cy + r * 0.54, r * 2, r * 0.46);
      ctx.strokeStyle = "rgba(247, 220, 139, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx - r, cy + r * 0.54); ctx.lineTo(cx + r, cy + r * 0.54); ctx.stroke();
      ctx.fillStyle = "#F7DC8B";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 " + Math.round(r * 0.145) + "px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✦ सादर श्रद्धांजलि ✦", cx, cy + r * 0.72);
    } else {
      // MUSEUM-GRADE ROYAL SARASWAT CREST MEDALLION FOR EXTERNAL JAYANTI / BIRTHDAY POETS (ZERO ugly 2-letter initials!)
      var jBg = ctx.createRadialGradient(cx, cy - r * 0.1, 14, cx, cy, r);
      jBg.addColorStop(0, "#FFFDF7");
      jBg.addColorStop(0.76, "#F7EEDB");
      jBg.addColorStop(1, "#E5CFA2");
      ctx.fillStyle = jBg;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      if (logoImg && logoImg.naturalWidth > 0) {
        var lw = logoImg.naturalWidth, lh = logoImg.naturalHeight;
        var cropS = Math.round(Math.min(lw, lh) * 0.74);
        var sxL = Math.round((lw - cropS) / 2);
        var syL = Math.round(lh * 0.015);
        ctx.drawImage(logoImg, sxL, syL, cropS, cropS, cx - r * 0.92, cy - r * 0.96, r * 1.84, r * 1.84);
      } else {
        var fBg = ctx.createRadialGradient(cx, cy - 16, 12, cx, cy, r);
        fBg.addColorStop(0, "#7B1620");
        fBg.addColorStop(1, "#3A0A10");
        ctx.fillStyle = fBg;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.strokeStyle = "#F7DC8B";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.42, cy + r * 0.25);
        ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.08, cx, cy + r * 0.24);
        ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.08, cx + r * 0.42, cy + r * 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.12, cy + r * 0.18);
        ctx.quadraticCurveTo(cx + r * 0.15, cy - r * 0.22, cx + r * 0.34, cy - r * 0.46);
        ctx.quadraticCurveTo(cx + r * 0.04, cy - r * 0.32, cx - r * 0.12, cy + r * 0.18);
        ctx.fillStyle = "#F7DC8B";
        ctx.fill();
      }

      ctx.fillStyle = "rgba(74, 11, 18, 0.90)";
      ctx.fillRect(cx - r, cy + r * 0.56, r * 2, r * 0.44);
      ctx.strokeStyle = "#F7DC8B";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - r, cy + r * 0.56); ctx.lineTo(cx + r, cy + r * 0.56); ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 " + Math.round(r * 0.145) + "px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✦ सारस्वत वन्दन ✦", cx, cy + r * 0.73);
    }
    ctx.restore();

    var rg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    rg.addColorStop(0, ringColor1);
    rg.addColorStop(0.5, ringColor2);
    rg.addColorStop(1, ringColor1);
    ctx.strokeStyle = rg;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ringColor1;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  var logoGold = ctx.createLinearGradient(0, 0, W, H);
  logoGold.addColorStop(0, "#FFF2C2");
  logoGold.addColorStop(0.35, "#E2B15B");
  logoGold.addColorStop(0.7, "#B7833E");
  logoGold.addColorStop(1, "#F7DC8B");

  if (th === "swarna_pandulipi") {
    var bg2 = ctx.createRadialGradient(W * 0.5, H * 0.28, 60, W * 0.5, H * 0.5, 900);
    bg2.addColorStop(0, "#FFFFFF");
    bg2.addColorStop(0.55, "#F5EFE2");
    bg2.addColorStop(1, "#DFCEB0");
    ctx.fillStyle = bg2;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, 430);
    ctx.strokeStyle = "rgba(183, 131, 62, 0.16)";
    ctx.lineWidth = 2;
    for (var p2 = 0; p2 < 20; p2++) {
      ctx.rotate((Math.PI * 2) / 20);
      ctx.beginPath();
      ctx.moveTo(0, -140);
      ctx.quadraticCurveTo(32, -210, 0, -265);
      ctx.quadraticCurveTo(-32, -210, 0, -140);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "#1F2233";
    ctx.lineWidth = 6;
    kcDrawRoundRect(ctx, 32, 32, W - 64, H - 64, 34);
    ctx.stroke();
    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 2.5;
    kcDrawRoundRect(ctx, 48, 48, W - 96, H - 96, 26);
    ctx.stroke();

    ctx.strokeStyle = "rgba(183, 131, 62, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(92, 230);
    ctx.quadraticCurveTo(92, 84, W / 2, 66);
    ctx.quadraticCurveTo(W - 92, 84, W - 92, 230);
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 118, crestHeaderLogo, "#1F2233", "#8E5E24", dateStr);
    drawPortraitMedallion(W / 2, 445, 162, "#F5EFE2", "#C9AE82", "#B7833E", "#1F2233");

    ctx.fillStyle = "#1F2233";
    kcDrawRoundRect(ctx, W / 2 - 270, 636, 540, 54, 27);
    ctx.fill();
    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#FFF5D6";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 28px 'Yatra One', serif";
    ctx.fillText("🪔 " + wishHeadlineShort + " 🪔", W / 2, 664);

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    kcDrawRoundRect(ctx, 94, 728, W - 188, 300, 26);
    ctx.fill();
    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = "rgba(183, 131, 62, 0.35)";
    ctx.font = "700 84px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("“", 118, 796);
    ctx.textAlign = "right";
    ctx.fillText("”", W - 118, 1006);
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 748, 260, W - 240, 40, "#1F2233");

    ctx.textAlign = "center";
    ctx.fillStyle = "#7B1620";
    ctx.font = "700 50px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1110);
    ctx.fillStyle = "#4A3A28";
    ctx.font = "700 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1162);

    ctx.fillStyle = "#1F2233";
    ctx.font = "600 20px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 86);

  } else if (th === "pushpa_toran") {
    ctx.fillStyle = "#FCFBF8";
    ctx.fillRect(0, 0, W, H);

    var lowG = ctx.createLinearGradient(0, 620, 0, H);
    lowG.addColorStop(0, "#7B1620");
    lowG.addColorStop(0.55, "#4E0B14");
    lowG.addColorStop(1, "#1F2233");
    ctx.fillStyle = lowG;
    ctx.beginPath();
    ctx.moveTo(0, 668);
    ctx.quadraticCurveTo(W * 0.5, 595, W, 650);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 668);
    ctx.quadraticCurveTo(W * 0.5, 595, W, 650);
    ctx.stroke();

    for (var ti = 0; ti < 13; ti++) {
      var tx = 66 + ti * 79;
      var ty = 52 + Math.round(Math.sin((ti / 12) * Math.PI) * 26);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.ellipse(tx - 16, ty + 14, 15, 24, -0.35, 0, Math.PI * 2);
      ctx.ellipse(tx + 16, ty + 14, 15, 24, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = (ti % 2 === 0) ? "#F59E0B" : "#EA580C";
      ctx.beginPath();
      ctx.arc(tx, ty + 6, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(tx, ty + 6, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    kcDrawLogoCrestHeader(ctx, W, 146, crestHeaderLogo, "#1F2233", "#B7833E", dateStr);
    drawPortraitMedallion(300, 442, 158, "#F5EFE2", "#D0BEA2", "#B7833E", "#7B1620");

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#B7833E";
    ctx.font = "700 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("✨ विशेष उत्सव दिवस ✨", 510, 344);
    ctx.fillStyle = "#7B1620";
    ctx.font = "700 54px 'Yatra One', serif";
    ctx.fillText(wishHeadlineLine1, 510, 412);
    ctx.fillStyle = "#1F2233";
    ctx.fillText(wishHeadlineLine2, 510, 478);
    ctx.fillStyle = "#5B4A3A";
    ctx.font = "600 21px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(wishSubLine1, 510, 540);
    ctx.fillText(wishSubLine2, 510, 570);

    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 686, 300, W - 180, 40, "#FFFDF7");

    ctx.strokeStyle = "rgba(247, 220, 139, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 200, 1020);
    ctx.lineTo(W / 2 + 200, 1020);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1094);
    ctx.fillStyle = "#F0EBE0";
    ctx.font = "600 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1146);

    ctx.fillStyle = "rgba(247, 220, 139, 0.85)";
    ctx.font = "600 20px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 84);

    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 6;
    kcDrawRoundRect(ctx, 22, 22, W - 44, H - 44, 30);
    ctx.stroke();

  } else if (th === "suryoday_gaurav") {
    var sGr = ctx.createLinearGradient(0, 0, 0, H);
    sGr.addColorStop(0, "#F8E3B0");
    sGr.addColorStop(0.32, "#C88A32");
    sGr.addColorStop(0.62, "#6E131E");
    sGr.addColorStop(1, "#1F2233");
    ctx.fillStyle = sGr;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = "rgba(31, 34, 51, 0.86)";
    ctx.beginPath();
    ctx.moveTo(64, H - 56);
    ctx.lineTo(64, 340);
    ctx.quadraticCurveTo(64, 118, W / 2, 62);
    ctx.quadraticCurveTo(W - 64, 118, W - 64, 340);
    ctx.lineTo(W - 64, H - 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    kcDrawLogoCrestHeader(ctx, W, 152, crestHeaderLogo, "#F7DC8B", "#F0EBE0", dateStr);
    drawPortraitMedallion(W / 2, 462, 160, "#8E5A22", "#1F2233", "#FFF2C2", "#B7833E");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 44px 'Yatra One', serif";
    ctx.fillText(wishHeadlineShort, W / 2, 676);

    ctx.fillStyle = "rgba(255, 253, 247, 0.09)";
    kcDrawRoundRect(ctx, 110, 730, W - 220, 290, 24);
    ctx.fill();
    ctx.strokeStyle = "rgba(247, 220, 139, 0.52)";
    ctx.lineWidth = 2;
    ctx.stroke();
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 746, 256, W - 240, 40, "#FFFDF7");

    ctx.fillStyle = "#FFF2C2";
    ctx.font = "700 50px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1104);
    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1154);

    ctx.fillStyle = "#F7DC8B";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 94);

  } else if (th === "kavya_sandhya" || th === "serenity") {
    var nGr = ctx.createRadialGradient(W * 0.5, H * 0.30, 50, W * 0.5, H * 0.55, 920);
    nGr.addColorStop(0, isDeath ? "#31243E" : "#2D324D");
    nGr.addColorStop(0.55, "#1F2233");
    nGr.addColorStop(1, "#0E101B");
    ctx.fillStyle = nGr;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    [[145,155],[215,112],[855,126],[942,190],[132,370],[948,342],[152,650],[922,670],[260,240],[820,255]].forEach(function(pt, i) {
      ctx.fillStyle = (i % 2 === 0) ? "rgba(247, 220, 139, 0.72)" : "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], (i % 3 === 0) ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    kcDrawRoundRect(ctx, 30, 30, W - 60, H - 60, 32);
    ctx.stroke();
    ctx.strokeStyle = "rgba(216, 168, 85, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, H - 80);
    ctx.lineTo(80, 260);
    ctx.quadraticCurveTo(80, 96, W / 2, 76);
    ctx.quadraticCurveTo(W - 80, 96, W - 80, 260);
    ctx.lineTo(W - 80, H - 80);
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 128, crestHeaderLogo, "#F7DC8B", "#D0BEA2", isDeath ? "✦ भावभीनी श्रद्धांजलि एवं स्मरण ✦" : dateStr);
    drawPortraitMedallion(W / 2, 444, 166, "#363C5A", "#141726", "#FFF2C2", "#B7833E");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 42px 'Yatra One', serif";
    ctx.fillText(wishHeadlineShort, W / 2, 666);

    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(isDeath ? "आपकी कालजयी रचनाएँ सदैव साहित्य-जगत को आलोकित करती रहेंगी।" : "ईश्वर आपको उत्तम स्वास्थ्य, दीर्घायु और यशस्वी काव्य-साधना प्रदान करें।", W / 2, 712);

    [762, 1044].forEach(function(ry) {
      var rg2 = ctx.createLinearGradient(160, 0, W - 160, 0);
      rg2.addColorStop(0, "rgba(216,168,85,0)");
      rg2.addColorStop(0.5, "#E2B15B");
      rg2.addColorStop(1, "rgba(216,168,85,0)");
      ctx.strokeStyle = rg2;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(160, ry);
      ctx.lineTo(W - 160, ry);
      ctx.stroke();
    });
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 774, 258, W - 200, 40, "#FFFDF7");

    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 50px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1118);
    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 23px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1168);

    ctx.fillStyle = "rgba(247, 220, 139, 0.8)";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 84);

  } else if (th === "rajasi_makhmal") {
    var mGr = ctx.createLinearGradient(0, 0, W, H);
    mGr.addColorStop(0, "#7B1620");
    mGr.addColorStop(0.5, "#4A0B12");
    mGr.addColorStop(1, "#1F2233");
    ctx.fillStyle = mGr;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#FCFBF8";
    kcDrawRoundRect(ctx, 56, 224, W - 112, H - 294, 34);
    ctx.fill();
    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 94, crestHeaderLogo, "#FFF2C2", "#F7DC8B", "");
    drawPortraitMedallion(W / 2, 340, 152, "#F0EBE0", "#C8B18A", "#B7833E", "#7B1620");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#B7833E";
    ctx.font = "700 21px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(dateStr, W / 2, 536);

    ctx.fillStyle = "#7B1620";
    ctx.font = "700 46px 'Yatra One', serif";
    ctx.fillText(wishHeadlineShort, W / 2, 594);

    ctx.fillStyle = "#F5EFE2";
    kcDrawRoundRect(ctx, 114, 650, W - 228, 300, 24);
    ctx.fill();
    ctx.strokeStyle = "#D0BEA2";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 666, 268, W - 240, 40, "#1F2233");

    ctx.fillStyle = "#1F2233";
    ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1036);
    ctx.fillStyle = "#7B1620";
    ctx.font = "700 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1090);

    ctx.fillStyle = "#1F2233";
    kcDrawRoundRect(ctx, 130, 1142, W - 260, 56, 28);
    ctx.fill();
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign, W / 2, 1170);

    ctx.fillStyle = "#F0EBE0";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("📱 " + cleanUrlDisp, W / 2, H - 34);

  } else {
    var dGr = ctx.createRadialGradient(W * 0.72, H * 0.28, 60, W * 0.5, H * 0.5, 960);
    dGr.addColorStop(0, "#313654");
    dGr.addColorStop(0.52, "#1F2233");
    dGr.addColorStop(1, "#111320");
    ctx.fillStyle = dGr;
    ctx.fillRect(0, 0, W, H);

    var gOrb = ctx.createRadialGradient(730, 440, 20, 730, 440, 320);
    gOrb.addColorStop(0, "rgba(183, 131, 62, 0.34)");
    gOrb.addColorStop(1, "rgba(183, 131, 62, 0)");
    ctx.fillStyle = gOrb;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 7;
    kcDrawRoundRect(ctx, 28, 28, W - 56, H - 56, 36);
    ctx.stroke();
    ctx.strokeStyle = "rgba(208, 190, 162, 0.36)";
    ctx.lineWidth = 2;
    kcDrawRoundRect(ctx, 48, 48, W - 96, H - 96, 26);
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 118, crestHeaderLogo, "#F7DC8B", "#D0BEA2", dateStr);

    ctx.fillStyle = logoGold;
    kcDrawRoundRect(ctx, 96, 294, 8, 286, 4);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#E2B15B";
    ctx.font = "700 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(isDeceasedLegend ? "साहित्यिक स्मरण" : "शुभ जन्मोत्सव", 126, 316);

    ctx.fillStyle = "#FCFBF8";
    ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(wishHeadlineLine1, 126, 388);
    ctx.fillStyle = "#F7DC8B";
    ctx.fillText(isDeceasedLegend ? "सादर" : "हार्दिक", 126, 452);
    ctx.fillStyle = "#FCFBF8";
    ctx.fillText(isDeceasedLegend ? "नमन!" : "शुभकामनाएँ", 126, 514);

    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("उत्तम स्वास्थ्य, दीर्घायु और यशस्वी", 126, 562);
    ctx.fillText("काव्य-साधना की मंगलकामना।", 126, 590);

    drawPortraitMedallion(748, 446, 174, "#3A3F61", "#161929", "#FFF2C2", "#B7833E");

    ctx.fillStyle = "rgba(252, 251, 248, 0.06)";
    kcDrawRoundRect(ctx, 88, 668, W - 176, 318, 26);
    ctx.fill();
    ctx.strokeStyle = "rgba(226, 177, 91, 0.56)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = "rgba(247, 220, 139, 0.48)";
    ctx.font = "700 84px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("“", 112, 738);
    ctx.textAlign = "right";
    ctx.fillText("”", W - 112, 962);

    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 688, 276, W - 220, 40, "#FCFBF8");

    ctx.textAlign = "center";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 54px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1074);
    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 25px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1130);

    ctx.strokeStyle = "rgba(226, 177, 91, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(130, 1192);
    ctx.lineTo(W - 130, 1192);
    ctx.stroke();

    ctx.fillStyle = "#F0EBE0";
    ctx.font = "600 20px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, 1236);
  }

  try {
    return canvas.toDataURL("image/jpeg", 0.92);
  } catch (e) {
    return "";
  }
}

window.kcBdayCardTheme = window.kcBdayCardTheme || "logo_darbar";

window.generateBirthdayTributeCardAsync = function(person, themeId) {
  if (!person) return Promise.resolve("");
  var logoSrc = "./icon-512.png";
  if (window.state && state.settings && state.settings.logo && String(state.settings.logo).indexOf("data:image/") === 0) logoSrc = state.settings.logo;
  var photoSrc = person.photo || "";
  return Promise.all([
    kcLoadCanvasImageSafe(photoSrc, 2200),
    kcLoadCanvasImageSafe(logoSrc, 1500)
  ]).then(function(imgs) {
    return kcPaintRoyalGreetingCanvas(person, themeId || window.kcBdayCardTheme, imgs[0], imgs[1]);
  });
};

function generateBirthdayTributeCard(person) {
  return kcPaintRoyalGreetingCanvas(person, window.kcBdayCardTheme, null, null);
}

function renderDailyJayantiCorner() {
  var wrap = document.getElementById("daily-jayanti-wrap");
  if (!wrap) return;
  var list = getTodaySahityakarBirthdays();
  if (!list.length) { wrap.innerHTML = ""; return; }
  var cur = list[jayantiIndex % list.length] || list[0];
  var todayKey = new Date().toISOString().slice(0, 10);
  if (autoBirthdayNotifiedKey !== todayKey) {
    autoBirthdayNotifiedKey = todayKey;
    var hasTodayNotif = state.notifications.some(function(n) { return n.id === "bday_notif_" + todayKey; });
    if (!hasTodayNotif) {
      state.notifications.unshift({
        id: "bday_notif_" + todayKey,
        title: (cur.isTributeDeath ? "🕯️ श्रद्धांजलि स्मरण: " : (cur.isFeaturedTribute ? "आज का साहित्यकार विशेष: " : "🎂 जन्मदिन विशेष: ")) + cur.name,
        body: cur.sub + " — स्वतः भाव-चित्र तैयार है।",
        type: "info",
        targetId: "",
        createdAt: Date.now()
      });
      saveLocalCache();
    }
  }
  var pillText = cur.isTributeDeath
    ? "🕯️ पुण्यतिथि / श्रद्धांजलि स्मरण"
    : (cur.isFeaturedTribute ? "🪔 साहित्यकार विशेष" : "🎂 आज का साहित्यकार जन्मदिन");
  var btnLabel = cur.isTributeDeath ? "🕯️ श्रद्धांजलि चित्र देखें" : "🎨 शुभकामना भाव-चित्र देखें";
  wrap.innerHTML =
    "<div class=\"jayanti-card\">" +
      "<div class=\"jayanti-top\">" +
        "<span class=\"jayanti-pill\">" + pillText + "</span>" +
        (list.length > 1 ? ("<button class=\"spot-mini-btn\" onclick=\"jayantiIndex=(jayantiIndex+1)%" + list.length + "; jayantiCardDataUrl=''; renderDailyJayantiCorner()\">अगला ▶</button>") : "") +
      "</div>" +
      "<h3 class=\"jayanti-name\">" + esc(cur.name) + "</h3>" +
      "<div class=\"jayanti-sub\">" + esc(cur.sub) + "</div>" +
      "<div class=\"jayanti-quote\">“" + esc(cur.line) + "”</div>" +
      (jayantiCardDataUrl ? ("<img class=\"jayanti-preview-img\" src=\"" + jayantiCardDataUrl + "\" alt=\"भाव चित्र\" />") : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
        "<button class=\"action-btn gold\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"showBirthdayCardPreview()\">" + btnLabel + "</button>" +
        (jayantiCardDataUrl ? ("<button type=\"button\" class=\"action-btn primary\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"kcDownloadImageDataUrl(jayantiCardDataUrl, 'sahityakar-card-' + Date.now() + '.jpg', 'काव्य चौपाल जयंती कार्ड', '')\">⬇️ गैलरी में सेव</button>") : "") +
      "</div>" +
    "</div>";
}

function showBirthdayCardPreview(themeOverride) {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  if (themeOverride) window.kcBdayCardTheme = themeOverride;
  showToast("🎨 भव्य HD शुभकामना कार्ड तैयार हो रहा है…");
  window.generateBirthdayTributeCardAsync(cur, window.kcBdayCardTheme).then(function(url) {
    if (url) {
      jayantiCardDataUrl = url;
      renderDailyJayantiCorner();
      showToast("✨ भव्य HD शुभकामना कार्ड तैयार है — अब डाउनलोड या साझा करें!");
    }
  });
}

window.kcSetBdayCardTheme = function(thId) {
  window.kcBdayCardTheme = thId || "royal_velvet";
  showBirthdayCardPreview(window.kcBdayCardTheme);
};

window.kcDownloadBirthdayCardNow = function() {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  var ensureUrl = jayantiCardDataUrl ? Promise.resolve(jayantiCardDataUrl) : window.generateBirthdayTributeCardAsync(cur, window.kcBdayCardTheme);
  ensureUrl.then(function(url) {
    if (!url) { showToast("कार्ड तैयार नहीं हो सका, पुनः प्रयास करें"); return; }
    jayantiCardDataUrl = url;
    var fname = "kavya-chaupal-birthday-" + Date.now() + ".jpg";
    var appUrl = window.kcGetAppShareUrl();
    var wishTxt = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — " : "🎂 जन्मदिन की अनंत शुभकामनाएँ — ") + cur.name + "\n🪔 काव्य चौपाल ऐप: " + appUrl;
    window.kcDownloadImageDataUrl(url, fname, "काव्य चौपाल शुभकामना कार्ड • " + cur.name, wishTxt);
  });
};

window.kcShareBirthdayCardImageNow = function() {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  var ensureUrl = jayantiCardDataUrl ? Promise.resolve(jayantiCardDataUrl) : window.generateBirthdayTributeCardAsync(cur, window.kcBdayCardTheme);
  ensureUrl.then(function(url) {
    if (!url) return;
    jayantiCardDataUrl = url;
    renderDailyJayantiCorner();
    var appUrl = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("jayanti", "", { t: cur.name, sub: cur.sub || "" }) : window.kcGetAppShareUrl();
    var fullTxt = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — *" : "🎂 जन्मदिन की अनंत मंगलकामनाएँ — *") +
      cur.name + "*\n" + (cur.sub || "") + "\n\n“" + (cur.line || "") + "”\n\n— काव्य चौपाल साहित्य परिवार 🪔\n📱 सीधे काव्य चौपाल ऐप पर जुड़ें:\n" + appUrl;
    window.kcShareImageCardWithText(url, "kavya-chaupal-card-" + Date.now() + ".jpg", "काव्य चौपाल • " + cur.name, fullTxt).then(function(ok) {
      if (!ok) {
        window.open("https://wa.me/?text=" + encodeURIComponent(fullTxt), "_blank");
      }
    });
  });
};

window.kcShareBirthdayEmailNow = function() {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  var appUrl = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("jayanti", "", { t: cur.name, sub: cur.sub || "" }) : window.kcGetAppShareUrl();
  var subj = (cur.isTributeDeath ? "भावपूर्ण श्रद्धांजलि — " : "जन्मदिन की हार्दिक शुभकामनाएँ — ") + cur.name + " | काव्य चौपाल";
  var body = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — " : "🎂 जन्मदिन की अनंत मंगलकामनाएँ — ") +
    cur.name + "\n" + (cur.sub || "") + "\n\n“" + (cur.line || "") + "”\n\n— काव्य चौपाल साहित्य परिवार 🪔\nसीधे काव्य चौपाल ऐप से जुड़ें: " + appUrl;
  window.location.href = "mailto:?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
};

function isUserTypingInForm() {
  var ae = document.activeElement;
  if (!ae) return false;
  var tag = (ae.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    if (ae.type === "checkbox" || ae.type === "radio" || ae.type === "button" || ae.type === "submit") return false;
    return true;
  }
  return !!ae.isContentEditable;
}


function getActiveLiveBroadcast() {
  var stLive = (typeof window.chaupalStudioState !== "undefined" && window.chaupalStudioState && window.chaupalStudioState.isLiveOnApp)
    ? {
        id: "live_broadcast_current",
        title: window.chaupalStudioState.liveTitle || "काव्य चौपाल — सजीव काव्य प्रसारण",
        platform: window.chaupalStudioState.platform || "काव्य चौपाल ऐप लाइव",
        url: window.chaupalStudioState.liveStreamUrl || ((state.settings && state.settings.socials && state.settings.socials.youtube) || "https://youtube.com/@kavyachaupal"),
        isLive: true
      }
    : null;
  if (stLive) return stLive;
  var vids = Array.isArray(state.videos) ? state.videos : [];
  var now = Date.now();
  return vids.find(function(v) {
    return v && v.isLive === true && (!v.createdAt || (now - Number(v.createdAt) < 6 * 3600 * 1000));
  }) || null;
}

function renderActiveLiveBroadcastBanner() {
  var liveObj = getActiveLiveBroadcast();
  var topGlobal = document.getElementById("global-live-broadcast-banner");
  if (topGlobal) {
    if (!liveObj) {
      topGlobal.innerHTML = "";
    } else {
      topGlobal.innerHTML =
        "<div style=\"margin-bottom:14px; padding:14px 16px; border-radius:20px; background:radial-gradient(circle at 85% 20%, rgba(254,202,202,0.22), transparent 50%), linear-gradient(135deg, #7F1D1D 0%, #450A0A 58%, #1E060A 100%); color:#FFFDF7; border:2px solid #F7DC8B; box-shadow:0 16px 38px rgba(127,29,29,0.28);\">" +
          "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
            "<div style=\"display:flex; align-items:center; gap:8px;\">" +
              "<span style=\"width:11px; height:11px; border-radius:50%; background:#EF4444; box-shadow:0 0 12px #EF4444; animation:livePulse 1.2s infinite; display:inline-block;\"></span>" +
              "<span style=\"font-size:12px; font-weight:800; letter-spacing:1px; color:#FCA5A5;\">LIVE BROADCAST • अभी सजीव प्रसारण जारी</span>" +
            "</div>" +
            "<span style=\"font-size:11.5px; padding:3px 10px; border-radius:999px; background:rgba(247,220,139,0.18); border:1px solid rgba(247,220,139,0.55); color:#FCE49C; font-weight:700;\">" + esc(liveObj.category || liveObj.platform || "काव्य चौपाल लाइव") + "</span>" +
          "</div>" +
          "<div class=\"font-royal\" style=\"font-size:21px; color:#F7DC8B; margin:8px 0 4px;\">" + esc(liveObj.title) + "</div>" +
          "<div style=\"font-size:12.5px; color:rgba(255,253,247,0.88); margin-bottom:12px;\">काव्य चौपाल मंच से सजीव प्रसारण चल रहा है — कहीं से भी जुड़े दर्शक लाइव विवरण व प्रसारण देख सकते हैं।</div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 14px; font-size:12.5px; font-weight:800;\" onclick=\"openVideoModal(dec('" + arg(liveObj.id || "live_broadcast_current") + "'))\">🔴 लाइव प्रसारण देखें</button>" +
            "<button type=\"button\" class=\"action-btn danger\" style=\"padding:8px 14px; font-size:12.5px; font-weight:800;\" onclick=\"if(typeof window.toggleFallbackLive==='function'){window.toggleFallbackLive();}\">⏹️ लाइव समाप्त करें</button>" +
            (liveObj.url ? ("<a class=\"action-btn primary\" style=\"padding:8px 14px; font-size:12.5px;\" href=\"" + esc(liveObj.url) + "\" target=\"_blank\" rel=\"noopener\">📺 बाहरी लाइव स्ट्रीम खोलें ↗</a>") : "") +
            "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 13px; font-size:12.5px; background:rgba(255,255,255,0.12); color:#FFFDF7; border-color:rgba(247,220,139,0.45);\" onclick=\"openManchSub('studio')\">🎙️ स्टूडियो कक्ष</button>" +
          "</div>" +
        "</div>";
    }
  }
  var targets = ["manch-events"];
  targets.forEach(function(id) {
    var host = document.getElementById(id);
    if (!host) return;
    var existing = host.querySelector(".kc-global-live-banner");
    if (!liveObj) {
      if (existing) existing.remove();
      return;
    }
    var html =
      "<div class=\"kc-global-live-banner\" style=\"margin-bottom:14px; padding:14px 16px; border-radius:20px; background:radial-gradient(circle at 85% 20%, rgba(254,202,202,0.22), transparent 50%), linear-gradient(135deg, #7F1D1D 0%, #450A0A 58%, #1E060A 100%); color:#FFFDF7; border:2px solid #F7DC8B; box-shadow:0 16px 38px rgba(127,29,29,0.28);\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
          "<div style=\"display:flex; align-items:center; gap:8px;\">" +
            "<span style=\"width:11px; height:11px; border-radius:50%; background:#EF4444; box-shadow:0 0 12px #EF4444; animation:livePulse 1.2s infinite; display:inline-block;\"></span>" +
            "<span style=\"font-size:12px; font-weight:800; letter-spacing:1px; color:#FCA5A5;\">LIVE BROADCAST • अभी सजीव प्रसारण जारी</span>" +
          "</div>" +
          "<span style=\"font-size:11.5px; padding:3px 10px; border-radius:999px; background:rgba(247,220,139,0.18); border:1px solid rgba(247,220,139,0.55); color:#FCE49C; font-weight:700;\">" + esc(liveObj.category || liveObj.platform || "काव्य चौपाल लाइव") + "</span>" +
        "</div>" +
        "<div class=\"font-royal\" style=\"font-size:21px; color:#F7DC8B; margin:8px 0 4px;\">" + esc(liveObj.title) + "</div>" +
        "<div style=\"font-size:12.5px; color:rgba(255,253,247,0.88); margin-bottom:12px;\">काव्य चौपाल मंच से सजीव प्रसारण चल रहा है — कहीं से भी जुड़े दर्शक लाइव विवरण व प्रसारण देख सकते हैं।</div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 14px; font-size:12.5px; font-weight:800;\" onclick=\"openVideoModal(dec('" + arg(liveObj.id || "live_broadcast_current") + "'))\">🔴 लाइव प्रसारण देखें</button>" +
          (liveObj.url ? ("<a class=\"action-btn primary\" style=\"padding:8px 14px; font-size:12.5px;\" href=\"" + esc(liveObj.url) + "\" target=\"_blank\" rel=\"noopener\">📺 बाहरी लाइव स्ट्रीम खोलें ↗</a>") : "") +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 13px; font-size:12.5px; background:rgba(255,255,255,0.12); color:#FFFDF7; border-color:rgba(247,220,139,0.45);\" onclick=\"openManchSub('studio')\">🎙️ स्टूडियो कक्ष</button>" +
        "</div>" +
      "</div>";
    if (existing) {
      existing.outerHTML = html;
    } else {
      host.insertAdjacentHTML("afterbegin", html);
    }
  });
}

function renderAll() {
  if (typeof window.kcSyncAdminVisibility === "function") window.kcSyncAdminVisibility();
  if (isUserTypingInForm()) return;
  reconcileAllPoetAdminLinks();
  var hdrTitle = document.getElementById("hdr-title");
  if (hdrTitle) hdrTitle.textContent = state.settings.appName || "काव्य चौपाल";
  var spName = document.getElementById("splash-app-name");
  if (spName) spName.textContent = state.settings.appName || "काव्य चौपाल";
  var spTag = document.getElementById("splash-tagline");
  if (spTag) spTag.textContent = state.settings.tagline || "";
  var abTitle = document.getElementById("about-title");
  if (abTitle) abTitle.textContent = state.settings.appName || "काव्य चौपाल";
  var abTag = document.getElementById("about-tagline");
  if (abTag) abTag.textContent = state.settings.tagline || "";
  var abDesc = document.getElementById("about-desc");
  if (abDesc) abDesc.textContent = (state.settings && state.settings.aboutText) || (DEFAULT_SETTINGS && DEFAULT_SETTINGS.aboutText) || "";

  var favBadge = document.getElementById("hdr-fav-badge");
  if (favBadge) {
    favBadge.textContent = state.favorites.length;
    favBadge.classList.toggle("show", state.favorites.length > 0);
  }

  var unreadNotifs = getUnreadNotificationsCount();
  var notifBadge = document.getElementById("hdr-notif-badge");
  if (notifBadge) {
    notifBadge.textContent = unreadNotifs;
    notifBadge.classList.toggle("show", unreadNotifs > 0);
  }

  var unreadMsgs = state.messages.filter(function(m) { return !m.adminReply; }).length;
  var pendBadge = document.getElementById("hdr-pending-badge");
  if (pendBadge) {
    pendBadge.textContent = unreadMsgs;
    pendBadge.classList.toggle("show", unreadMsgs > 0);
  }

  // CRITICAL ZERO-FREEZE GUARD: only pause background DOM rebuild during active recording or fullscreen call/sabha (NEVER during minimized PiP!)
  if (window.kcIsMediaBusy && window.kcIsMediaBusy()) {
    return;
  }

  var curTab = state.activeTab || "poems";
  renderTopAccountBar();
  renderBrandLogo();

  if (curTab === "poems") {
    renderSpotlight();
    renderActiveLiveBroadcastBanner();
    renderDailyRiddle();
    renderDailyJayantiCorner();
    renderHomeDropdowns();
    renderVidhaStrip();
    renderPoetFilterStrip();
    renderPoemsGrid();
  } else if (curTab === "kosh") {
    if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab();
  } else if (curTab === "poets") {
    renderPoetsDirectory();
    if (state.activePoetName) renderPoetDetail(state.activePoetName);
  } else if (curTab === "manch") {
    // Only render active Manch sub-pane (NEVER touch Studio while in Studio!)
    var mSub = state.manchSub || "events";
    if (mSub === "events") renderEventsPane();
    else if (mSub === "videos") renderVideosPane();
    else if (mSub === "competition") renderCompetitionPane();
    else if (mSub === "ebooks") renderEbooksPane();
    else if (mSub === "matra") renderMatraPane();
    else if (mSub === "antakshari") renderAntakshariPane();
    var sbM = document.getElementById("manch-studio");
    if (sbM && mSub !== "studio") sbM.style.display = "none";
  } else if (curTab === "favorites") {
    renderFavorites();
  } else if (curTab === "corner") {
    renderMyCorner();
  } else if (curTab === "sahitya") {
    renderChaupalSahityaCorner();
  } else if (curTab === "admins") {
    renderAdminsDirectory();
    if (state.activeAdminId) renderAdminDetail(state.activeAdminId);
  } else if (curTab === "about") {
    renderSocialLinks();
    if (typeof renderAdminsInAboutTab === "function") renderAdminsInAboutTab();
  }
}

/* ================= GRAND ROYAL SPOTLIGHT (आज का विशेष भाव कॉर्नर) ================= */
var spotlightFlashTimer = null;
var spotlightLineMode = 4; // 2 or 4 crisp lines only

function pickCuratedLines(content, desiredCount) {
  var raw = String(content || "")
    .split("\n")
    .map(function(l) { return l.replace(/^[\s\|।॥]+|[\s\|]+$/g, "").trim(); })
    .filter(function(l) { return l.length > 2 && l.indexOf("--") !== 0; });
  if (!raw.length) return [];
  var count = (desiredCount === 2 || raw.length < 4) ? Math.min(2, raw.length) : 4;
  if (raw.length <= count) return raw;
  // Pick first 2 lines and last 2 lines (or first 2) for high impact
  if (count === 4) {
    return raw.slice(0, 2).concat(raw.slice(raw.length - 2));
  }
  return raw.slice(0, 2);
}

function nextSpotlight(delta) {
  var pool = (typeof getChaupalSahityaPoems === "function") ? getChaupalSahityaPoems() : (state.poems || []);
  if (!pool || !pool.length) return;
  var cur = ((state.spotlightIdx || 0) % pool.length + pool.length) % pool.length;
  state.spotlightIdx = (cur + delta + pool.length) % pool.length;
  renderSpotlight(true);
}

function toggleSpotlightLineCount() {
  spotlightLineMode = (spotlightLineMode === 4) ? 2 : 4;
  renderSpotlight(true);
}

function startSpotlightAutoFlash() {
  clearInterval(spotlightFlashTimer);
  spotlightFlashTimer = setInterval(function() {
    if (document.hidden) return;
    var box = document.getElementById("spotlight-flash-box");
    var _tpSp = document.getElementById("tab-poems"); if (!box || !_tpSp || !_tpSp.classList.contains("active")) return;
    box.classList.remove("flash-anim");
    void box.offsetWidth;
    box.classList.add("flash-anim");
  }, 5500);
}

function getChaupalSahityaPoems() {
  var poetNames = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
  var ids = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
  if (!poetNames.length && !ids.length) return state.poems || [];
  var normP = (typeof window.kcNormPoetMatchStr === "function")
    ? window.kcNormPoetMatchStr
    : function(s) { return String(s || "").trim().toLowerCase(); };
  var pSet = {};
  poetNames.forEach(function(nm) { var k = normP(nm); if (k) pSet[k] = true; });
  var idSet = {};
  ids.forEach(function(id) { if (id) idSet[id] = true; });
  var picked = [];
  var seen = {};
  var pKeysArr = Object.keys(pSet);
  (state.poems || []).forEach(function(p) {
    if (!p || !p.id || seen[p.id]) return;
    var pn = normP(p.poet);
    var poetHit = !!(pn && pSet[pn]);
    if (!poetHit && pn && pKeysArr.length) {
      for (var pi = 0; pi < pKeysArr.length; pi++) {
        var pk = pKeysArr[pi];
        if (pk && (pn.indexOf(pk + " ") === 0 || pk.indexOf(pn + " ") === 0)) { poetHit = true; break; }
      }
    }
    if (poetHit || (ids.length && idSet[p.id])) {
      seen[p.id] = true;
      picked.push(p);
    }
  });
  return picked.length ? picked : (state.poems || []);
}

function toggleChaupalSahityaPoem(poemId) {
  if (!state.adminUnlocked) {
    showToast("चौपाल साहित्य में रचना चुनने या हटाने का अधिकार केवल एडमिन को है 🔒");
    return;
  }
  if (!Array.isArray(state.chaupalSahityaIds)) state.chaupalSahityaIds = [];
  var idx = state.chaupalSahityaIds.indexOf(poemId);
  if (idx !== -1) {
    state.chaupalSahityaIds.splice(idx, 1);
    showToast("रचना ‘चौपाल साहित्य’ सूची से हटाई गई");
  } else {
    state.chaupalSahityaIds.unshift(poemId);
    showToast("✦ रचना ‘चौपाल साहित्य’ में शामिल की गई");
  }
  state.settings.chaupalSahityaIds = state.chaupalSahityaIds.slice();
  saveLocalCache();
  cloudSaveDoc("settings", "settings", { chaupalSahityaIds: state.chaupalSahityaIds });
  renderSpotlight(true);
  renderChaupalSahityaCorner();
}

function openChaupalSahityaCorner() {
  switchTab("sahitya");
  renderChaupalSahityaCorner();
}

function renderChaupalSahityaCorner() {
  var box = document.getElementById("chaupal-sahitya-body");
  if (!box) return;
  var ids = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
  var _blkCsc = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var curated = ids.map(function(id) {
    return (state.poems || []).find(function(p) { return p.id === id; });
  }).filter(function(p) { return !!p && (!_blkCsc.length || _blkCsc.indexOf(String(p.poet || "").trim()) === -1); });
  var isAdm = !!state.adminUnlocked;

  var headerHtml =
    "<div class=\"corner-hero\">" +
      "<div style=\"font-size:12px; letter-spacing:1.4px; color:#F7DC8B; margin-bottom:4px;\">✦ संपादकीय चयन एवं मुख्य पृष्ठ फ़्लैश कोष</div>" +
      "<h2 class=\"font-royal\" style=\"font-size:26px; margin:0 0 6px; color:#F7DC8B;\">📖 चौपाल साहित्य कॉर्नर</h2>" +
      "<div style=\"font-size:13px; color:rgba(255,248,234,0.88); line-height:1.55;\">" +
        (isAdm
          ? "एडमिन मोड सक्रिय: आप डाली गई सभी रचनाओं में से छाँटकर ‘चौपाल साहित्य’ में जोड़ सकते हैं। Home पृष्ठ पर इन्हीं रचनाओं में से फ्लैश होगा।"
          : "यहाँ एडमिन मण्डल द्वारा चयनित चुनिंदा रचनाएँ संकलित हैं, जो मुख्य पृष्ठ (Home) पर विशेष भाव में फ्लैश होती हैं।") +
      "</div>" +
      "<div class=\"corner-stats-grid\">" +
        "<div class=\"corner-stat-box\"><div class=\"corner-stat-num\">" + curated.length + "</div><div class=\"corner-stat-lbl\">चयनित रचनाएँ</div></div>" +
        "<div class=\"corner-stat-box\"><div class=\"corner-stat-num\">" + (state.poems ? state.poems.length : 0) + "</div><div class=\"corner-stat-lbl\">कुल उपलब्ध रचनाएँ</div></div>" +
        "<div class=\"corner-stat-box\"><div class=\"corner-stat-num\">" + (isAdm ? "सक्रिय" : "पाठक") + "</div><div class=\"corner-stat-lbl\">चयन अधिकार</div></div>" +
      "</div>" +
      "" +
    "</div>";

  var curatedListHtml =
    "<div class=\"section-head\"><h3 class=\"section-title\">✦ चौपाल साहित्य की चयनित रचनाएँ (" + curated.length + ")</h3><span class=\"section-hint\">Home पर फ्लैश</span></div>" +
    (curated.length
      ? ("<div class=\"cards-grid two-col\">" + curated.map(function(p) {
          return "<div class=\"poem-card\" onclick=\"openReader(dec('" + arg(p.id) + "'))\">" +
            "<div class=\"poem-card-top\"><span class=\"genre-tag\">✦ चौपाल साहित्य • " + esc(p.genre || "काव्य") + "</span>" +
            (isAdm ? ("<button type=\"button\" class=\"sm-btn del\" onclick=\"event.stopPropagation(); toggleChaupalSahityaPoem(dec('" + arg(p.id) + "'))\">✕ हटाएँ</button>") : "") +
            "</div>" +
            "<h3 class=\"poem-card-title\">" + esc(p.title) + "</h3>" +
            "<p class=\"poem-card-excerpt\">" + esc(p.content) + "</p>" +
            "<div class=\"poem-card-foot\"><span class=\"poem-author-link\">✒️ " + esc(p.poet) + "</span><span style=\"font-size:11px;color:var(--text-muted);\">" + (typeof window.kcResolvePoemPubTs === "function" && window.kcResolvePoemPubTs(p) ? ("📅 " + esc(window.kcFormatDateOnly(window.kcResolvePoemPubTs(p), true)) + " • ") : "") + "<span class=\"read-more-link\">पढ़ें →</span></span></div>" +
          "</div>";
        }).join("") + "</div>")
      : "<div class=\"empty-box\">अभी ‘चौपाल साहित्य’ में कोई विशेष रचना नहीं छाँटी गई है।" + (isAdm ? " नीचे सभी रचनाओं में से अपनी पसंद की रचनाएँ चुनें।" : "") + "</div>");

  var adminPickerHtml = "";
  if (isAdm) {
    adminPickerHtml =
      "<div class=\"section-head\" style=\"margin-top:20px;\"><h3 class=\"section-title\">👑 एडमिन चयन — सभी रचनाओं में से छाँटें</h3><span class=\"section-hint\">केवल एडमिन</span></div>" +
      "<div class=\"cards-grid\">" +
      (state.poems || []).map(function(p) {
        var isPicked = ids.indexOf(p.id) !== -1;
        return "<div class=\"admin-list-item\">" +
          "<div class=\"admin-item-info\">" +
            "<div class=\"admin-item-title\">" + esc(p.title) + " <span class=\"mini-badge\">" + esc(p.genre || "काव्य") + "</span></div>" +
            "<div class=\"admin-item-sub\">✒️ " + esc(p.poet) + " • " + esc(String(p.content || "").replace(/\n+/g, " ").slice(0, 90)) + "</div>" +
          "</div>" +
          "<div class=\"admin-item-btns\">" +
            "<button type=\"button\" class=\"" + (isPicked ? "sm-btn del" : "btn-approve") + "\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(p.id) + "'))\">" + (isPicked ? "✓ चयनित (हटाएँ)" : "+ चौपाल साहित्य में डालें") + "</button>" +
          "</div>" +
        "</div>";
      }).join("") +
      "</div>";
  }

  box.innerHTML = headerHtml + curatedListHtml + adminPickerHtml;
}

function renderSpotlight(shouldFlash) {
  var wrap = document.getElementById("spotlight-wrap");
  if (!wrap) return;
  var _blkSp = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var pool = getChaupalSahityaPoems().filter(function(p) { return !!p && (!_blkSp.length || _blkSp.indexOf(String(p.poet || "").trim()) === -1); });
  if (!pool.length) { wrap.innerHTML = ""; return; }
  var hasExplicitSahitya = Array.isArray(state.chaupalSahityaIds) && state.chaupalSahityaIds.some(function(id) {
    return (state.poems || []).some(function(p) { return p.id === id; });
  });
  var feat = pool[state.spotlightIdx % pool.length] || pool[0];
  var posterTwoLines = (typeof window.kcGetPoemPosterLines === "function") ? window.kcGetPoemPosterLines(feat) : pickCuratedLines(feat.content, 2);
  var linesArr = (spotlightLineMode === 2 && posterTwoLines.length) ? posterTwoLines : pickCuratedLines(feat.content, spotlightLineMode);
  var realVis = (typeof window.kcGetRealVisualForPoem === "function") ? window.kcGetRealVisualForPoem(feat) : null;
  var bestSavedCov = (typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(feat) : "";
  var imgUrl = (realVis && realVis.url)
    || bestSavedCov
    || (typeof window.kcGetOrCreatePoemCover === "function" ? window.kcGetOrCreatePoemCover(feat, false, true) : "");
  var ptObjSp = (typeof getAllPoetObjects === "function") ? (getAllPoetObjects() || []).find(function(x) { return x && x.name === feat.poet; }) : null;
  var ptPhotoSp = (ptObjSp && ptObjSp.photo) ? ptObjSp.photo : "";
  var ptAvSp = ptPhotoSp
    ? ("<img src=\"" + esc(ptPhotoSp) + "\" alt=\"\" style=\"width:28px;height:28px;border-radius:50%;object-fit:cover;border:1.5px solid #FDE047;flex-shrink:0;\" />")
    : ("<span style=\"width:28px;height:28px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FEF08A;font-size:12px;font-weight:800;border:1.5px solid #FDE047;flex-shrink:0;\">" + esc(String(feat.poet || "क").charAt(0)) + "</span>");
  var spotHidden = (typeof isViewsHiddenForPoetName === "function") ? isViewsHiddenForPoetName(feat.poet) : false;

  var posterOverlayHtml =
    "<div class=\"kc-flash-poster-box\" onclick=\"openReader(dec('" + arg(feat.id) + "'))\" style=\"position:relative; width:100%; max-width:320px; aspect-ratio:3/4; margin:0 auto; border-radius:20px; overflow:hidden; border:2.5px solid #F7DC8B; box-shadow:0 16px 36px rgba(0,0,0,0.48); background:#1B070C; cursor:pointer; flex-shrink:0;\">" +
      "<img class=\"spotlight-bhav-thumb\" data-kc-poem-id=\"" + esc(feat.id) + "\" src=\"" + esc(imgUrl) + "\" alt=\"\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,this.getAttribute('data-kc-poem-id')||'')\" style=\"width:100% !important; height:100% !important; max-width:none !important; margin:0 !important; border:none !important; border-radius:0 !important; object-fit:cover !important; display:block !important;\" />" +
      "<div style=\"position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,5,9,0.52) 0%, rgba(16,5,9,0.06) 34%, rgba(16,5,9,0.72) 68%, rgba(12,4,8,0.95) 100%); pointer-events:none;\"></div>" +
      "<div style=\"position:absolute; inset:8px; border-radius:14px; border:1px solid rgba(247,220,139,0.55); pointer-events:none;\"></div>" +
      "<div style=\"position:absolute; top:14px; left:50%; transform:translateX(-50%); padding:3px 13px; border-radius:999px; background:rgba(16,5,9,0.74); border:1px solid rgba(247,220,139,0.78); color:#FEF08A; font-family:'Yatra One',serif; font-size:11.5px; letter-spacing:0.5px; white-space:nowrap;\">✦ काव्य चौपाल ✦</div>" +
      "<div style=\"position:absolute; left:12px; right:12px; bottom:14px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:7px;\">" +
        "<div class=\"font-royal\" style=\"font-size:21px; line-height:1.22; color:#FFFDF7; text-shadow:0 2px 12px rgba(0,0,0,0.95), 0 0 16px rgba(204,132,12,0.5);\">" + esc(feat.title) + "</div>" +
        "<div style=\"width:90px; height:1.5px; background:linear-gradient(90deg, transparent, #F7DC8B, transparent);\"></div>" +
        (posterTwoLines.length
          ? ("<div style=\"width:100%; padding:8px 10px; border-radius:13px; background:rgba(16,5,9,0.74); border:1px solid rgba(247,220,139,0.45); font-family:'Tiro Devanagari Hindi','Noto Serif Devanagari',serif; font-size:" + (posterTwoLines.length >= 3 ? "12px" : "13px") + "; line-height:1.58; color:#FFF8E7; text-shadow:0 1px 4px rgba(0,0,0,0.8);\">" +
              posterTwoLines.map(function(ln, li) {
                var prefix = li === 0 ? "“" : "";
                var suffix = li === posterTwoLines.length - 1 ? "”" : "";
                return "<div style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + esc(prefix + ln + suffix) + "</div>";
              }).join("") +
            "</div>")
          : "") +
        "<div style=\"display:inline-flex; align-items:center; gap:7px; padding:4px 13px 4px 5px; border-radius:999px; background:rgba(18,5,10,0.88); border:1.5px solid #F7DC8B; box-shadow:0 4px 14px rgba(0,0,0,0.45);\">" +
          ptAvSp +
          "<span style=\"color:#FEF08A; font-size:12.5px; font-weight:800;\">" + esc(feat.poet) + "</span>" +
        "</div>" +
      "</div>" +
    "</div>";

  wrap.innerHTML =
    "<div class=\"spotlight-card\" data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + esc(feat.id) + "\">" +
      "<div class=\"spotlight-crown-crest\">" +
        "<span class=\"spotlight-crest-line\"></span>" +
        "<span class=\"spotlight-diya-pill\">📖 चौपाल साहित्य • फ़्लैश कॉर्नर</span>" +
        "<span class=\"spotlight-crest-line\"></span>" +
      "</div>" +
      "<div class=\"spotlight-top-row\">" +
        "<span class=\"spotlight-badge\">✦ " + (hasExplicitSahitya ? "चौपाल साहित्य" : "मुख्य संग्रह") + " • " + esc(feat.genre || "काव्य") + (!spotHidden ? (" • <span data-kc-views-pid=\"" + esc(feat.id) + "\">👁️ " + kcFormatViewsCompact(typeof kcGetEffectivePoemViews === "function" ? kcGetEffectivePoemViews(feat) : (feat.views || 0)) + "</span>") : "") + "</span>" +
        "<div class=\"spotlight-nav-btns\">" +
          "<button class=\"spot-mini-btn\" onclick=\"toggleSpotlightLineCount()\">" + (linesArr.length === 4 ? "2 पंक्ति" : "4 पंक्ति") + "</button>" +
          "<button class=\"spot-mini-btn\" onclick=\"nextSpotlight(-1)\">◀</button>" +
          "<button class=\"spot-mini-btn\" onclick=\"nextSpotlight(1)\">▶</button>" +
        "</div>" +
      "</div>" +
      "<div class=\"spotlight-body-grid " + (imgUrl ? "has-img" : "") + "\">" +
        posterOverlayHtml +
        "<div style=\"flex:1; min-width:0;\">" +
          "<div class=\"font-royal\" style=\"font-size:21px; color:#FCE49C; margin-bottom:8px; text-align:center;\">" + esc(feat.title) + "</div>" +
          "<div id=\"spotlight-flash-box\" class=\"spotlight-quote-box " + (shouldFlash ? "flash-anim" : "") + "\" onclick=\"openReader(dec('" + arg(feat.id) + "'))\">" +
            "<div class=\"spotlight-quote\">" +
              linesArr.map(function(ln, li) {
                return "<span class=\"spotlight-line-chip\">" + esc((li === 0 ? "“" : "") + ln + (li === linesArr.length - 1 ? "”" : "")) + "</span>";
              }).join("") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      "<div class=\"spotlight-foot\">" +
        "<span>✒️ <strong>" + esc(feat.poet) + "</strong></span>" +
        "<div class=\"spotlight-actions\">" +
          "<button class=\"spot-mini-btn\" onclick=\"openChaupalSahityaCorner()\">📖 चौपाल साहित्य</button>" +
          "<button class=\"spot-mini-btn\" onclick=\"openBhavStudio(dec('" + arg(feat.id) + "'))\">🎨 भाव-कार्ड</button>" +
          "<button class=\"spot-mini-btn\" style=\"background:#F7DC8B; color:#2B080D; font-weight:800;\" onclick=\"openReader(dec('" + arg(feat.id) + "'))\">संपूर्ण पढ़ें →</button>" +
        "</div>" +
      "</div>" +
    "</div>";
}

function renderHomeDropdowns() {
  var gDrop = document.getElementById("poem-genre-dropdown");
  if (gDrop) {
    var genres = ["सभी"].concat(getAllGenres());
    gDrop.innerHTML = genres.map(function(g) {
      return "<option value=\"" + esc(g) + "\" " + (state.selectedGenre === g ? "selected" : "") + ">" + (g === "सभी" ? "❖ सभी विधाएँ (ड्रॉप-डाउन)" : ("❖ विधा: " + esc(g))) + "</option>";
    }).join("");
  }
  var mDrop = document.getElementById("poem-mood-dropdown");
  if (mDrop) {
    mDrop.innerHTML = "<option value=\"सभी\" " + (state.selectedMoodFilter === "सभी" ? "selected" : "") + ">🎭 सभी भाव (ड्रॉप-डाउन)</option>" +
      MOOD_OPTIONS.map(function(m) {
        return "<option value=\"" + esc(m.id) + "\" " + (state.selectedMoodFilter === m.id ? "selected" : "") + ">" + esc(m.label) + "</option>";
      }).join("");
  }
}

function renderVidhaStrip() {
  var el = document.getElementById("vidha-strip");
  if (!el) return;
  var counts = {};
  state.poems.forEach(function(p) {
    if (state.selectedPoetFilter !== "सभी" && p.poet !== state.selectedPoetFilter) return;
    counts[p.genre] = (counts[p.genre] || 0) + 1;
  });
  var total = Object.values(counts).reduce(function(a, b) { return a + b; }, 0);
  var genres = ["सभी"].concat(getAllGenres());
  el.innerHTML = genres.map(function(g) {
    var c = g === "सभी" ? total : (counts[g] || 0);
    if (g !== "सभी" && c === 0 && state.selectedGenre !== g) return "";
    var active = state.selectedGenre === g ? "active" : "";
    return "<button class=\"pill-chip " + active + "\" onclick=\"selectGenre(dec(\'" + arg(g) + "\'))\">" + esc(g) + " <span class=\"count\">" + c + "</span></button>";
  }).join("");
}

function renderPoetFilterStrip() {
  var el = document.getElementById("poet-strip");
  if (!el) return;
  var poets = getAllPoetObjects();
  var counts = {};
  state.poems.forEach(function(p) {
    if (state.selectedGenre !== "सभी" && p.genre !== state.selectedGenre) return;
    counts[p.poet] = (counts[p.poet] || 0) + 1;
  });
  var allActive = state.selectedPoetFilter === "सभी" ? "active" : "";
  var html = "<button class=\"poet-chip " + allActive + "\" onclick=\"selectPoetFilter(\'सभी\')\"><div class=\"avatar-sm\">सब</div><div><div class=\"poet-chip-name\">सभी कवि</div><div class=\"poet-chip-sub\">" + state.poems.length + " रचनाएँ</div></div></button>";
  poets.forEach(function(pt) {
    var c = counts[pt.name] || 0;
    var totalByPoet = kcGetPoemsForAuthor(pt, null).length;
    if (totalByPoet === 0) return;
    var active = state.selectedPoetFilter === pt.name ? "active" : "";
    var isActPt = isPersonCurrentlyActive(pt);
    var avatar = pt.photo ? ("<img src=\"" + pt.photo + "\" alt=\"" + esc(pt.name) + "\">") : esc(initials(pt.name));
    html += "<button class=\"poet-chip " + active + "\" onclick=\"selectPoetFilter(dec(\'" + arg(pt.name) + "\'))\"><div class=\"avatar-sm\" style=\"position:relative;\">" + avatar + (isActPt ? "<span style=\"position:absolute; right:-2px; bottom:-2px; width:10px; height:10px; border-radius:50%; background:#2563EB; border:1.5px solid #fff; box-shadow:0 0 6px #2563EB;\"></span>" : "") + "</div><div><div class=\"poet-chip-name\">" + esc(pt.name) + (isActPt ? " <span title=\"सक्रिय\" style=\"color:#2563EB; font-size:12px;\">●</span>" : "") + "</div><div class=\"poet-chip-sub\">" + c + " रचनाएँ</div></div></button>";
  });
  el.innerHTML = html;
}

function selectGenre(g) { state.selectedGenre = g; renderHomeDropdowns(); renderVidhaStrip(); renderPoetFilterStrip(); renderPoemsGrid(); }
function selectMoodFilter(m) { state.selectedMoodFilter = m; renderHomeDropdowns(); renderPoemsGrid(); }
function selectPoetFilter(name) { state.selectedPoetFilter = name; renderVidhaStrip(); renderPoetFilterStrip(); renderPoemsGrid(); }
function resetPoemFilters(fromPop) {
  state.selectedGenre = "सभी"; state.selectedMoodFilter = "सभी"; state.selectedPoetFilter = "सभी"; state.poemSearch = "";
  var inp = document.getElementById("poem-search"); if (inp) inp.value = "";
  var clr = document.getElementById("poem-search-clear"); if (clr) clr.classList.remove("show");
  renderHomeDropdowns(); renderVidhaStrip(); renderPoetFilterStrip(); renderPoemsGrid();
  if (!fromPop) syncBackAfterUiClose();
}
function onPoemSearch() {
  var inp = document.getElementById("poem-search"); var val = inp ? inp.value : "";
  state.poemSearch = val.trim().toLowerCase();
  var clr = document.getElementById("poem-search-clear"); if (clr) clr.classList.toggle("show", val.length > 0);
  renderPoemsGrid();
}
function clearPoemSearch() { var inp = document.getElementById("poem-search"); if (inp) inp.value = ""; onPoemSearch(); }

function poemCardHTML(p) {
  var liked = state.favorites.indexOf(p.id) !== -1;
  var dCnt = getTotalDaad(p);
  var cCnt = state.comments.filter(function(c) { return c.poemId === p.id; }).length;
      var vHiddenP = isViewsHiddenForPoetName(p.poet);
      var vCntP = (typeof kcGetEffectivePoemViews === "function") ? kcGetEffectivePoemViews(p) : Number(p.views || 0);
      return "<article class=\"poem-card\" data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + esc(p.id) + "\" onclick=\"openReader(dec(\'" + arg(p.id) + "\'))\">" +
    "<div class=\"poem-card-top\">" +
      "<div style=\"display:flex; gap:5px; flex-wrap:wrap;\">" +
        "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
        (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
        (!isViewsHiddenForPoetName(p.poet) ? ("<span class=\"mood-tag\">👁️ " + Number(p.views || 0) + " बार देखा गया</span>") : "") +
      "</div>" +
      "<button type=\"button\" class=\"fav-mini " + (liked ? "liked" : "") + "\" onclick=\"event.stopPropagation(); toggleFavorite(dec(\'" + arg(p.id) + "\'))\">" + (liked ? "♥" : "♡") + "</button>" +
    "</div>" +
    (p.bhavImage ? ("<img class=\"poem-bhav-banner\" src=\"" + p.bhavImage + "\" alt=\"भाव चित्र\" />") : "") +
    "<h3 class=\"poem-card-title\">" + esc(p.title) + "</h3>" +
    "<p class=\"poem-card-excerpt\">" + esc(p.content) + "</p>" +
    "<div class=\"poem-card-foot\">" +
      "<span class=\"poem-author-link\" onclick=\"event.stopPropagation(); openPoetProfile(dec(\'" + arg(p.poet) + "\'))\">✒️ " + esc(p.poet) + "</span>" +
      "<span class=\"read-more-link\">" + (!vHiddenP ? ("👁️ " + vCntP + " • ") : "") + (dCnt > 0 ? ("👏 " + dCnt + " • ") : "") + (cCnt > 0 ? ("💬 " + cCnt + " • ") : "") + "पढ़ें →</span>" +
    "</div>" +
  "</article>";
}

function renderPoemsGrid() {
  var grid = document.getElementById("poems-grid"); if (!grid) return;
  var bar = document.getElementById("active-filter-bar"); var barText = document.getElementById("active-filter-text");
  var _blkList = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var filtered = state.poems.filter(function(p) {
    if (_blkList.length && p && p.poet && _blkList.indexOf(String(p.poet).trim()) !== -1) return false;
    if (state.selectedGenre !== "सभी" && p.genre !== state.selectedGenre) return false;
    if (state.selectedMoodFilter !== "सभी" && (p.mood || detectPoemMood(p.content)) !== state.selectedMoodFilter) return false;
    if (state.selectedPoetFilter !== "सभी" && p.poet !== state.selectedPoetFilter) return false;
    if (state.poemSearch && !(typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.mood || "") + " " + (p.content || ""), state.poemSearch) : ((p.title + " " + p.poet + " " + p.genre + " " + (p.mood || "") + " " + p.content).toLowerCase().indexOf(state.poemSearch) !== -1))) return false;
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
  var lbl = document.getElementById("poems-count-label"); if (lbl) lbl.textContent = filtered.length + " रचनाएँ";
  if (!filtered.length) { grid.innerHTML = "<div class=\"empty-box\" style=\"grid-column:1/-1;\">कोई रचना उपलब्ध नहीं है।</div>"; return; }
  grid.innerHTML = filtered.map(poemCardHTML).join("");
}

window._kcPoetsDirMode = window._kcPoetsDirMode || "poets";
window.kcSetPoetsDirMode = function(mode) {
  window._kcPoetsDirMode = (mode === "readers") ? "readers" : "poets";
  renderPoetsDirectory();
};

function renderPoetsDirectory() {
  var qEl = document.getElementById("poet-search");
  var q = (qEl ? qEl.value : "").trim().toLowerCase();
  var _blkPd = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var allPeople = getAllPoetObjects().filter(function(pt) {
    if (!pt || !pt.name) return false;
    if (_blkPd.length && _blkPd.indexOf(String(pt.name).trim()) !== -1) return false;
    return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((pt.name || "") + " " + (pt.city || "") + " " + (pt.occupation || "") + " " + (pt.bio || ""), q) : ((pt.name + " " + (pt.city || "") + " " + (pt.occupation || "") + " " + (pt.bio || "")).toLowerCase().indexOf(q) !== -1));
  });

  var poemsMap = {};
  var poetsOnly = [];
  var readersOnly = [];
  allPeople.forEach(function(pt) {
    var linkedAdm = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
    var pList = kcGetPoemsForAuthor(pt, linkedAdm);
    poemsMap[pt.id || pt.name] = pList;
    if (pList.length > 0) poetsOnly.push(pt);
    else readersOnly.push(pt);
  });

  var sortActiveThenAlpha = function(a, b) {
    var aAct = isPersonCurrentlyActive(a) ? 1 : 0;
    var bAct = isPersonCurrentlyActive(b) ? 1 : 0;
    if (aAct !== bAct) return bAct - aAct;
    return String(a.name || "").trim().localeCompare(String(b.name || "").trim(), "hi");
  };
  poetsOnly.sort(sortActiveThenAlpha);
  readersOnly.sort(sortActiveThenAlpha);

  var mode = window._kcPoetsDirMode === "readers" ? "readers" : "poets";
  var showList = (mode === "readers") ? readersOnly : poetsOnly;
  var cntEl = document.getElementById("poets-dir-count");
  if (cntEl) {
    cntEl.textContent = (mode === "readers")
      ? (readersOnly.length + " पाठक / सदस्य")
      : (poetsOnly.length + " प्रकाशित कवि (वर्णमाला क्रम)");
  }
  var grid = document.getElementById("poets-dir-grid");
  if (!grid) return;

  var swBar = document.getElementById("kc-poets-readers-switch");
  if (!swBar && grid.parentNode) {
    swBar = document.createElement("div");
    swBar.id = "kc-poets-readers-switch";
    swBar.style.cssText = "display:flex; gap:8px; flex-wrap:wrap; margin:0 0 12px; align-items:center;";
    grid.parentNode.insertBefore(swBar, grid);
  }
  if (swBar) {
    swBar.innerHTML =
      "<button type=\"button\" class=\"action-btn " + (mode === "poets" ? "primary" : "") + "\" style=\"padding:7px 14px; font-size:12.5px; border-radius:99px;\" onclick=\"kcSetPoetsDirMode('poets')\">✒️ कवि सूची (" + poetsOnly.length + ")</button>" +
      "<button type=\"button\" class=\"action-btn " + (mode === "readers" ? "gold" : "") + "\" style=\"padding:7px 14px; font-size:12.5px; border-radius:99px;\" onclick=\"kcSetPoetsDirMode('readers')\">📖 पाठक / सदस्य (" + readersOnly.length + ")</button>" +
      "<span style=\"font-size:11px; color:var(--text-muted); margin-left:auto;\">🔵 सक्रिय सदस्य शीर्ष पर • अ–ज्ञ क्रम</span>";
  }

  var _pdHtml = showList.map(function(pt) {
    var poems = poemsMap[pt.id || pt.name] || [];
    var _pdPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
    var av = _pdPh ? ("<img src=\"" + _pdPh + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
    var vBadgePt = !pt.hideViews ? ("<span class=\"mini-badge\" data-kc-views-ptid=\"" + esc(pt.id) + "\">👁️ " + kcFormatViewsCompact(pt.views || 0) + "</span>") : "";
    var flwrsCnt = getFollowersForPoet(pt).length;
    var isActDirPt = isPersonCurrentlyActive(pt);
    var roleTag = poems.length > 0 ? "<span class=\"mini-badge\" style=\"background:rgba(123,22,32,0.12); color:var(--primary); font-weight:800;\">✒️ कवि</span>" : "<span class=\"mini-badge\" style=\"background:rgba(204,132,12,0.14); color:#92400E;\">📖 पाठक</span>";
    var flwBtnHtml = buildFollowActionBtnHTML(pt.name, pt.id, "padding:4px 10px; font-size:11.5px; border-radius:99px;");
    return "<div class=\"person-card\" data-kc-imp-type=\"poet\" data-kc-imp-id=\"" + esc(pt.id || pt.name) + "\" data-kc-imp-name=\"" + esc(pt.name) + "\" onclick=\"openPoetProfile(dec(\'" + arg(pt.name) + "\'))\"><div class=\"avatar-md\" style=\"position:relative;\">" + av + (isActDirPt ? "<span title=\"सक्रिय\" style=\"position:absolute; right:-3px; bottom:-3px; width:13px; height:13px; border-radius:50%; background:#2563EB; border:2px solid #fff; box-shadow:0 0 8px #2563EB;\"></span>" : "") + "</div><div class=\"person-info\"><div style=\"display:flex; justify-content:space-between; align-items:flex-start; gap:6px; flex-wrap:wrap;\"><div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\"><h3 class=\"person-name\" style=\"margin:0;\">" + esc(pt.name) + "</h3>" + roleTag + activeBlueDotHTML(isActDirPt, "सक्रिय") + "</div>" + flwBtnHtml + "</div>" + (pt.occupation ? ("<div class=\"person-role\">" + esc(pt.occupation) + "</div>") : "") + "<div class=\"person-meta\"><span>📍 " + esc(pt.city || "भारत") + "</span></div><div class=\"person-meta\" style=\"margin-top:6px;\">" + (poems.length > 0 ? ("<span class=\"mini-badge\">📜 " + poems.length + " रचनाएँ</span>") : "") + "<span class=\"mini-badge\">👥 " + flwrsCnt + " फ़ॉलोअर्स</span>" + vBadgePt + "</div></div></div>";
  }).join("") || "<div class=\"empty-box\" style=\"grid-column:1/-1;\">" + (mode === "readers" ? "कोई पाठक सदस्य नहीं मिला।" : "कोई प्रकाशित कवि नहीं मिला।") + "</div>";
  window.kcSetHtmlIfChanged(grid, _pdHtml);
}

function openPoetProfile(poetName) {
  var nm = (poetName || "").trim();
  if (!nm) return;
  try { recordPoetView(nm); } catch (e) {}
  try { closeModal("reader-modal", true); } catch (e) {
    var rm = document.getElementById("reader-modal");
    if (rm) rm.classList.remove("open");
  }
  try { pushAppView("poet"); } catch (e) {}
  state.activeTab = "poets";
  state.activePoetName = nm;
  persistCurrentViewState();
  document.querySelectorAll(".tab-view").forEach(function(v) { v.classList.remove("active"); });
  var tPoets = document.getElementById("tab-poets");
  if (tPoets) tPoets.classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === "poets"); });
  var listV = document.getElementById("poets-list-view");
  var detV = document.getElementById("poet-detail-view");
  if (listV) listV.style.display = "none";
  if (detV) detV.style.display = "block";
  try { renderPoetDetail(nm); } catch (e) {}
  try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
}
function closePoetDetail(fromPop) { state.activePoetName = null; document.getElementById("poet-detail-view").style.display = "none"; document.getElementById("poets-list-view").style.display = "block"; if (!fromPop) syncBackAfterUiClose(); }

function renderStructuredBioCard(person, titleText, allowPrivateMobile) {
  var items = [];
  if (person.birth && person.birth.trim()) items.push({ ic: "🎂", lbl: "जन्म", val: esc(person.birth), full: false });
  if (person.death && person.death.trim()) items.push({ ic: "🕯️", lbl: "स्मृति / मृत्यु", val: esc(person.death), full: false });
  if (person.birthPlace && person.birthPlace.trim()) items.push({ ic: "🏡", lbl: "जन्म स्थान", val: esc(person.birthPlace), full: false });
  if (person.city && person.city.trim()) items.push({ ic: "📍", lbl: "वर्तमान स्थान", val: esc(person.city), full: false });
  if (person.education && person.education.trim()) items.push({ ic: "🎓", lbl: "शिक्षा", val: esc(person.education), full: false });
  if (person.occupation && person.occupation.trim()) items.push({ ic: "💼", lbl: "भूमिका / सम्प्रति", val: esc(person.occupation), full: false });
  var _bioJoinTs = (typeof window.kcResolvePoetJoinTs === "function") ? window.kcResolvePoetJoinTs(person) : Number(person.joinedAt || person.createdAt || 0);
  if (_bioJoinTs && typeof window.kcFormatDateOnly === "function") {
    var _bioJoinStr = window.kcFormatDateOnly(_bioJoinTs, false);
    if (_bioJoinStr) items.push({ ic: "🗓️", lbl: "मञ्च से जुड़ाव", val: esc(_bioJoinStr), full: false });
  }
  if (allowPrivateMobile && person.mobile && person.mobile.trim()) {
    items.push({ ic: "🔒", lbl: "मोबाइल (केवल एडमिन/निजी)", val: esc(person.mobile), full: false });
  }
  if (person.mainGenres && person.mainGenres.trim()) {
    var pills = person.mainGenres.split(/[,،、|]/).map(function(s) { return s.trim(); }).filter(Boolean);
    items.push({ ic: "✒️", lbl: "मुख्य विधाएँ", val: "<div class=\"vidha-pills-row\">" + pills.map(function(g) { return "<span class=\"mini-badge\">❖ " + esc(g) + "</span>"; }).join("") + "</div>", full: true });
  }
  if (person.publications && person.publications.trim()) items.push({ ic: "📚", lbl: "प्रकाशित कृतियाँ", val: esc(person.publications), full: true });
  if (person.awards && person.awards.trim()) items.push({ ic: "🏆", lbl: "प्रमुख सम्मान", val: esc(person.awards), full: true });
  if (person.special && person.special.trim()) items.push({ ic: "✨", lbl: "विशेष", val: esc(person.special), full: true });
  if (person.bio && person.bio.trim()) items.push({ ic: "📜", lbl: "संक्षिप्त परिचय", val: esc(person.bio), full: true });
  if (!items.length) return "";
  return "<div class=\"bio-card\"><h3 class=\"section-title\" style=\"margin:0;\">📜 " + (titleText || "साहित्यिक परिचय") + "</h3><div class=\"bio-grid\">" + items.map(function(it) { return "<div class=\"bio-item " + (it.full ? "full" : "") + "\"><div class=\"bio-ic\">" + it.ic + "</div><div style=\"min-width:0; flex:1;\"><div class=\"bio-lbl\">" + it.lbl + "</div><div class=\"bio-val\">" + it.val + "</div></div></div>"; }).join("") + "</div></div>";
}

var poetDetailSubView = "poems";
function setPoetDetailSubView(v, poetName) {
  poetDetailSubView = v;
  renderPoetDetail(poetName);
}


function buildProfileChatCallButtonsHTML(person) {
  try {
    var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var pName = (person && person.name) ? String(person.name) : "रचनाकार";
    var pEmail = resolveTargetEmailForPerson((person && person.ownerEmail) || "", pName);
    if (me && pEmail && pEmail === me.email) return "";
    return "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:9px;\">" +
      "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px; border-radius:99px;\" onclick=\"event.stopPropagation(); openDirectChatWithPerson(dec(\'" + arg(pEmail) + "\'), dec(\'" + arg(pName) + "\'))\">💬 चैट खोलें</button>" +
      "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px; border-radius:99px;\" onclick=\"event.stopPropagation(); startDirectCallWithPerson(\'audio\', dec(\'" + arg(pEmail) + "\'), dec(\'" + arg(pName) + "\'))\">🎙️ ऑडियो कॉल</button>" +
      "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px; border-radius:99px;\" onclick=\"event.stopPropagation(); startDirectCallWithPerson(\'video\', dec(\'" + arg(pEmail) + "\'), dec(\'" + arg(pName) + "\'))\">🎥 वीडियो कॉल</button>" +
    "</div>";
  } catch (e) {
    return "";
  }
}

function openDirectChatWithPerson(peerEmail, peerName) {
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me) {
    showToast("चैट के लिए कृपया पहले लॉगिन करें 🔐");
    if (typeof openSubmitModal === "function") openSubmitModal("poet");
    return;
  }
  var tEm = resolveTargetEmailForPerson(peerEmail, peerName);
  if (typeof ensureChaupalSocialCollections === "function") ensureChaupalSocialCollections();
  if (tEm) chaupalSocialState.selectedPeerEmail = tEm;
  chaupalSocialState.subTab = "chat";
  switchTab("social");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function startDirectCallWithPerson(callMode, peerEmail, peerName) {
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me) {
    showToast("कॉल के लिए कृपया पहले लॉगिन करें 🔐");
    if (typeof openSubmitModal === "function") openSubmitModal("poet");
    return;
  }
  var tEm = resolveTargetEmailForPerson(peerEmail, peerName);
  if (tEm) chaupalSocialState.selectedPeerEmail = tEm;
  switchTab("social");
  chaupalSocialState.subTab = "call";
  if (typeof startChaupalCallSession === "function") {
    startChaupalCallSession(callMode || "video", (peerName || tEm || "सदस्य") + " के साथ कॉल", tEm, peerName);
  }
}

var expandedPoetPoemIds = {};

function togglePoetPoemExpand(poemId, poetName) {
  expandedPoetPoemIds[poemId] = !expandedPoetPoemIds[poemId];
  renderPoetDetail(poetName);
}

function renderPoetDetail(poetName) {
  var container = document.getElementById("poet-detail-view"); if (!container) return;
  var pt = getAllPoetObjects().find(function(p) { return p.name === poetName; }) || { name: poetName, city: "", bio: "", photo: "" };
  var _linkedAdmForPt = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
  var allPoems = kcGetPoemsForAuthor(pt, _linkedAdmForPt);
  if (!allPoems.length && pt && pt.name && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
    window._kcPoetDetailProbed = window._kcPoetDetailProbed || {};
    var _pkProbe = String(pt.name).trim();
    if (!window._kcPoetDetailProbed[_pkProbe]) {
      window._kcPoetDetailProbed[_pkProbe] = Date.now();
      var _probeJobs = [
        db.collection(ROOT_COL).doc("poems").collection("items").where("poet", "==", _pkProbe).get().catch(function() { return null; })
      ];
      var _probeEm = String((pt.ownerEmail || pt.email || (_linkedAdmForPt && _linkedAdmForPt.ownerEmail) || "")).toLowerCase().trim();
      if (_probeEm) {
        _probeJobs.push(db.collection(ROOT_COL).doc("poems").collection("items").where("ownerEmail", "==", _probeEm).get().catch(function() { return null; }));
      }
      Promise.all(_probeJobs).then(function(snaps) {
        var extra = [];
        (snaps || []).forEach(function(snap) {
          if (snap && !snap.empty) snap.forEach(function(doc) { extra.push(Object.assign({ id: doc.id }, doc.data() || {})); });
        });
        if (extra.length) {
          state.poems = kcDedupeListById(extra.concat(state.poems || []));
          state.poems.sort(function(a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
          saveLocalCache(true);
          if (state.activePoetName === poetName) renderPoetDetail(poetName);
          if (typeof window.renderAdminsInAboutTab === "function") try { window.renderAdminsInAboutTab(); } catch (e) {}
        }
      }).catch(function() {});
    }
  }
  var followersList = getFollowersForPoet(pt);
  var followingList = getFollowingForPoet(pt);
  var _pdPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
    var av = _pdPh ? ("<img src=\"" + _pdPh + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
  var isOwner = !!(state.currentUser && state.currentUser.email && pt.ownerEmail && state.currentUser.email.toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim());
  var canSeePrivate = isOwner || !!state.adminUnlocked;
  var flwActionBtn = buildFollowActionBtnHTML(pt.name, pt.id, "padding:8px 15px; font-size:13px; border-radius:99px;");

  var bottomContentHtml = "";
  if (poetDetailSubView === "followers") {
    bottomContentHtml = "<h3 class=\"section-title\">👥 फ़ॉलोअर्स (" + followersList.length + ")</h3>" +
      (followersList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-top:8px;\">" + followersList.map(function(f) {
        var fPt = resolvePoetObjByNameOrId(f.followerName, f.followerPoetId);
        var fName = (fPt && fPt.name) || f.followerName || "रचनाकार";
        var fId = (fPt && fPt.id) || f.followerPoetId || "";
        var fAv = (fPt && fPt.photo) ? ("<img src=\"" + fPt.photo + "\">") : esc(initials(fName));
        return "<div class=\"person-card\" onclick=\"openPoetProfile(dec('" + arg(fName) + "'))\"><div class=\"avatar-md\">" + fAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(fName) + "</div><div class=\"person-meta\">" + esc((fPt && fPt.city) || "काव्य चौपाल सदस्य") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(fName, fId, "padding:4px 10px; font-size:11.5px; border-radius:99px;") + "</div></div></div>";
      }).join("") + "</div>") : "<div class=\"empty-box\">अभी कोई फ़ॉलोअर नहीं है।</div>");
  } else if (poetDetailSubView === "following") {
    bottomContentHtml = "<h3 class=\"section-title\">✨ फ़ॉलोइंग (" + followingList.length + ")</h3>" +
      (followingList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-top:8px;\">" + followingList.map(function(f) {
        var tPt = resolvePoetObjByNameOrId(f.targetPoetName, f.targetPoetId);
        var tName = (tPt && tPt.name) || f.targetPoetName || "रचनाकार";
        var tId = (tPt && tPt.id) || f.targetPoetId || "";
        var tAv = (tPt && tPt.photo) ? ("<img src=\"" + tPt.photo + "\">") : esc(initials(tName));
        return "<div class=\"person-card\" onclick=\"openPoetProfile(dec('" + arg(tName) + "'))\"><div class=\"avatar-md\">" + tAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(tName) + "</div><div class=\"person-meta\">" + esc((tPt && tPt.city) || "काव्य चौपाल रचनाकार") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(tName, tId, "padding:4px 10px; font-size:11.5px; border-radius:99px;") + "</div></div></div>";
      }).join("") + "</div>") : "<div class=\"empty-box\">अभी किसी को फ़ॉलो नहीं किया गया है।</div>");
  } else {
    bottomContentHtml =
      "<div class=\"section-head\"><h3 class=\"section-title\">✦ इनकी समस्त रचनाएँ (" + allPoems.length + ")</h3><span class=\"section-hint\">पढ़ने हेतु टैप करें</span></div>" +
      (allPoems.length
        ? ("<div class=\"cards-grid two-col kc-poems-grid\" style=\"margin-top:8px;\">" + allPoems.map(function(p) {
            return (typeof window.poemCardHTML === "function") ? window.poemCardHTML(p) : "";
          }).join("") + "</div>")
        : "<div class=\"empty-box\">अभी इस रचनाकार की कोई रचना प्रकाशित नहीं है।</div>");
  }

  container.innerHTML =
    "<button class=\"back-bar\" onclick=\"closePoetDetail()\">← सभी रचनाकार</button>" +
    "<div class=\"profile-hero\">" +
      "<div class=\"profile-top\">" +
        "<div class=\"avatar-lg\">" + av + "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<h2 class=\"profile-name\">" + esc(pt.name) + "</h2>" +
          (pt.occupation ? ("<div class=\"profile-sub\" style=\"color:#FCE49C; font-weight:600; margin-bottom:3px;\">" + esc(pt.occupation) + "</div>") : "") +
          "<div class=\"profile-sub\">📍 " + esc(pt.city || "काव्य चौपाल परिवार") + "</div>" +
          (function() {
            var _jt = (typeof window.kcResolvePoetJoinTs === "function") ? window.kcResolvePoetJoinTs(pt, allPoems) : Number(pt.joinedAt || pt.createdAt || 0);
            var _js = (_jt && typeof window.kcFormatDateOnly === "function") ? window.kcFormatDateOnly(_jt, false) : "";
            return _js ? ("<div class=\"profile-sub\" style=\"font-size:12px; opacity:0.9; margin-top:2px;\">🗓️ काव्य चौपाल से जुड़े: " + esc(_js) + "</div>") : "";
          })() +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;\">" +
            flwActionBtn +
            (function() {
              var isAdmHere = !!(state.adminUnlocked || (typeof isMainOrMasterAdmin === "function" && isMainOrMasterAdmin()));
              if (!isAdmHere) return "";
              var normS = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
              var inCsPt = Array.isArray(state.chaupalSahityaPoets) && state.chaupalSahityaPoets.some(function(x) { return normS(x) === normS(pt.name); });
              return "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 13px;font-size:12.5px;border-radius:99px;background:" + (inCsPt ? "rgba(21,128,61,0.85)" : "rgba(198,146,44,0.32)") + ";color:#FFFDF7;border-color:#F7DC8B;\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); renderPoetDetail(dec('" + arg(pt.name) + "'));}\">" + (inCsPt ? "✦ चौपाल साहित्य कवि ✓" : "📖 + चौपाल साहित्य में जोड़ें") + "</button>";
            })() +
            "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 13px;font-size:12.5px;border-radius:99px;background:rgba(255,255,255,0.14);color:#FFF9EC;border-color:rgba(247,220,139,0.55);\" onclick=\"kcShareEntityLink('poet', dec('" + arg(pt.name) + "'), dec('" + arg(pt.name) + "'), dec('" + arg(pt.city || 'काव्य चौपाल रचनाकार') + "'))\">📲 प्रोफ़ाइल शेयर</button>" + (!isOwner ? ("<button type=\"button\" class=\"action-btn\" style=\"padding:7px 11px;font-size:12px;border-radius:99px;background:rgba(217,38,78,0.22);color:#FECDD3;border-color:rgba(254,205,211,0.5);\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('poet', dec('" + arg(pt.id || pt.name) + "'), dec('" + arg(pt.name) + "'), dec('" + arg(pt.name) + "'))\">🚩 रिपोर्ट / ब्लॉक</button>") : "") + "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 13px; font-size:12.5px; border-radius:99px;\" onclick=\"openSubmitModal('poet')\">✒️ प्रोफ़ाइल बनाएँ / बदलें</button>" +
          "</div>" +
        "</div>" +
      "</div>" +
      (pt.quote && pt.quote.trim() ? ("<div class=\"profile-quote\">“" + esc(pt.quote) + "”</div>") : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;\">" +
        "<button type=\"button\" class=\"pill-chip " + (poetDetailSubView === "poems" ? "active" : "") + "\" onclick=\"setPoetDetailSubView('poems', dec('" + arg(pt.name) + "'))\">📜 रचनाएँ (" + allPoems.length + ")</button>" +
        "<button type=\"button\" class=\"pill-chip " + (poetDetailSubView === "followers" ? "active" : "") + "\" onclick=\"setPoetDetailSubView('followers', dec('" + arg(pt.name) + "'))\">👥 फ़ॉलोअर्स (" + followersList.length + ")</button>" +
        "<button type=\"button\" class=\"pill-chip " + (poetDetailSubView === "following" ? "active" : "") + "\" onclick=\"setPoetDetailSubView('following', dec('" + arg(pt.name) + "'))\">✨ फ़ॉलोइंग (" + followingList.length + ")</button>" +
      "</div>" +
    "</div>" +
    renderStructuredBioCard(pt, esc(pt.name) + " — साहित्यिक परिचय", canSeePrivate) +
    bottomContentHtml;
}

/* ================= MEMBER PERSONAL CORNER (हर सदस्य का निजी कॉर्नर + एडमिन संदेश) ================= */
function setCornerSubTab(st) {
  state.cornerSubTab = st;
  renderMyCorner();
}
window.openCornerFollowList = function(mode) {
  state.cornerNetworkMode = (mode === "following") ? "following" : "followers";
  state.cornerSubTab = "network";
  renderMyCorner();
};

function renderMyCorner() {
  var box = document.getElementById("my-corner-body");
  if (!box) return;
  if (!state.currentUser || !state.currentUser.email) {
    box.innerHTML =
      "<div class=\"auth-gate-box\" style=\"text-align:center;\">" +
        "<div style=\"font-size:44px; margin-bottom:6px;\">🏛️</div>" +
        "<h2 class=\"font-royal\" style=\"font-size:24px; color:var(--primary); margin:0 0 6px;\">आपका निजी साहित्यिक कॉर्नर</h2>" +
        "<p class=\"font-literary\" style=\"font-size:14px; color:var(--text-muted); margin:0 0 14px;\">हर जुड़े सदस्य का अपना समर्पित कॉर्नर—जहाँ आपकी प्रोफ़ाइल, कवि चित्र, आपकी सभी रचनाएँ और एडमिन टीम से सीधा संवाद उपलब्ध रहता है।</p>" +
        "<button class=\"google-auth-btn\" style=\"max-width:340px; margin:0 auto 10px;\" onclick=\"signInWithGoogle(\'poet\')\"><span>🔐</span><span>ईमेल व पासवर्ड से लॉगिन करें</span></button>" +
        "<div><button class=\"action-btn primary\" onclick=\"openSubmitModal(\'poet\')\">ईमेल से लॉगिन / प्रोफ़ाइल बनाएँ →</button></div>"
        + "<div style=\"margin-top:12px;font-size:11.5px;color:var(--text-muted);\">लॉगिन कर आप हमारी <a href=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/privacy\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary);font-weight:700;\">गोपनीयता नीति</a> एवं <a href=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/terms\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary);font-weight:700;\">सामुदायिक शर्तों</a> से सहमत होते हैं।</div>" +
      "</div>";
    return;
  }

  var em = state.currentUser.email;
  var pubPoet = getPoetByEmail(em);
  var pendPoet = getPendingPoetByEmail(em);
  var prof = pubPoet || pendPoet;
  if (!pubPoet && (!window._kcLastCornerProfSyncAt || (Date.now() - window._kcLastCornerProfSyncAt) > 20000)) {
    window._kcLastCornerProfSyncAt = Date.now();
    try { kcFetchOwnPendingProfileFromCloud(em); } catch (eCp) {}
  }
  var _unclaimedClaimHtml = "";
  var emClean = String(em || "").toLowerCase().trim();
  var memberName = prof ? prof.name : (state.currentUser.displayName || emClean.split("@")[0]);
  var kcNormName = function(s) {
    return String(s || "").trim().replace(/\s+/g, " ").replace(/['"‘’“”]/g, "'").replace(/डॉ\./g, "डॉ०").toLowerCase();
  };
  var myNormName = kcNormName(prof ? prof.name : memberName);
  var kcPoemIsMine = function(p) {
    if (!p) return false;
    var pEm = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
    if (emClean && pEm && pEm === emClean) return true;
    if (myNormName && kcNormName(p.poet) === myNormName) return true;
    return false;
  };
  var myPublishedPoems = (state.poems || []).filter(kcPoemIsMine);
  var myPendingPoems = (state.pendingPoems || []).filter(kcPoemIsMine);
  var myMessages = state.messages.filter(function(m) { return (m.senderEmail || "").toLowerCase() === em; });
  var myNetPt = { id: prof ? prof.id : "", name: memberName, ownerEmail: em };
  var myFollowersList = getFollowersForPoet(myNetPt);
  var myFollowingList = getFollowingForPoet(myNetPt);

  var _mcRealPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(prof, null, em) : ((prof && prof.photo && !kcIsEmailAvatarUrl(prof.photo)) ? prof.photo : "");
  var av = _mcRealPh ? ("<img src=\"" + _mcRealPh + "\">") : esc(initials(memberName));
  var _pendQueueArr = (typeof kcReadRetryQueue === "function") ? kcReadRetryQueue() : [];
  var _pendSyncCnt = _pendQueueArr.length;
  var _pendPoemCnt = _pendQueueArr.filter(function(x) { return x && x.section === "poems"; }).length;
  var _pendFailedBefore = _pendQueueArr.some(function(x) { return x && Number(x.fails || 0) >= 1; });
  var _syncDetailTxt = _pendPoemCnt > 0
    ? ("⏳ " + _pendSyncCnt + " प्रविष्टि (" + _pendPoemCnt + " रचना सहित) क्लाउड सिंक की प्रतीक्षा में हैं।")
    : ("⏳ आपकी " + _pendSyncCnt + " प्रविष्टि क्लाउड पर सिंक होने की प्रतीक्षा में है।");
  var _syncRetryBannerHtml = (_pendSyncCnt > 0)
    ? ("<div class=\"form-box\" style=\"margin-bottom:10px; border:1.5px solid #D97706; background:rgba(217,119,6,0.12); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;\">" +
        "<div style=\"font-size:12px; font-weight:700; color:var(--primary); flex:1; min-width:170px;\">" + _syncDetailTxt + "</div>" +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"kcFlushPendingCloudWritesNow(true)\">☁️ अभी सिंक करें</button>" +
          (_pendFailedBefore ? "<button type=\"button\" class=\"sm-btn del\" style=\"padding:6px 10px; font-size:11.5px;\" onclick=\"kcClearStuckRetryQueue()\">🧹 कतार साफ़ करें</button>" : "") +
        "</div>" +
      "</div>")
    : "";
  var _quickPhotoBannerHtml = _syncRetryBannerHtml + ((!_mcRealPh && prof)
    ? ("<div class=\"form-box\" style=\"margin-bottom:10px; border:1.5px solid var(--gold); background:var(--gold-soft); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
        "<div style=\"font-size:12.5px; font-weight:700; color:var(--primary);\">📷 आपका असली कवि चित्र अभी अपलोड नहीं है (ईमेल चित्र नहीं दिखाया जाता)।</div>" +
        "<label class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px; cursor:pointer; margin:0;\">📷 अपना कवि चित्र लगाएँ<input type=\"file\" accept=\"image/*\" style=\"display:none;\" onchange=\"kcQuickUploadMyPortrait(this)\" /></label>" +
      "</div>")
    : "");

  var subHtml = "";
  if (state.cornerSubTab === "poems") {
    var _cloudSyncBarHtml =
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px; padding:8px 11px; border-radius:12px; background:var(--bg-elevated); border:1px solid var(--border); font-size:12px; color:var(--text-muted);\">" +
        "<span>☁️ आपकी सभी प्रकाशित रचनाएँ क्लाउड पर सुरक्षित हैं (" + myPublishedPoems.length + " रचनाएँ)</span>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"kcManualSyncMyCornerPoems()\">🔄 क्लाउड से रचनाएँ ताज़ा करें</button>" +
      "</div>";
    var pubCards = _cloudSyncBarHtml + (myPublishedPoems.length ? ("<div class=\"cards-grid two-col\">" + myPublishedPoems.map(function(pm) {
      return "<div>" + poemCardHTML(pm) +
        "<div style=\"margin-top:6px; display:flex; justify-content:flex-end; gap:6px;\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); editMyOwnPoem(dec(\'" + arg(pm.id) + "\'))\">✏️ अपनी रचना संपादित करें</button>" +
        "</div></div>";
    }).join("") + "</div>") : "<div class=\"empty-box\">आपकी कोई प्रकाशित रचना अभी नहीं दिखी। यदि आपने अभी-अभी डेटा क्लियर किया है, तो ऊपर ‘🔄 क्लाउड से रचनाएँ ताज़ा करें’ दबाएँ या ऊपर सूची से अपनी कवि प्रोफ़ाइल लिंक करें।</div>");
    var pendCards = myPendingPoems.length ? ("<h4 class=\"section-title\" style=\"margin-top:16px;\">⏳ समीक्षाधीन रचनाएँ (" + myPendingPoems.length + ")</h4>" + myPendingPoems.map(function(p) {
      return "<div class=\"pending-card\"><div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;\"><div><span class=\"genre-tag\">" + esc(p.genre) + "</span>" + (p.mood ? (" <span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") + "</div><button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); editMyPendingPoem(dec('" + arg(p.id) + "'))\">✏️ समीक्षाधीन रचना संपादित करें</button></div><div class=\"font-royal\" style=\"font-size:18px; color:var(--primary); margin-top:5px;\">" + esc(p.title) + "</div>" + (p.bhavImage ? ("<img src=\"" + p.bhavImage + "\" style=\"width:120px; border-radius:10px; border:1px solid var(--gold); margin-top:6px;\" />") : "") + "<div class=\"pending-poem-preview\">" + esc(p.content) + "</div></div>";
    }).join("")) : "";
    subHtml = "<h3 class=\"section-title\">📜 मेरी प्रकाशित रचनाएँ (" + myPublishedPoems.length + ")</h3>" + pubCards + pendCards;
  } else if (state.cornerSubTab === "bio") {
    subHtml = prof
      ? renderStructuredBioCard(prof, "मेरा संपूर्ण साहित्यिक विवरण", true) + "<div style=\"text-align:center;\"><button class=\"action-btn primary\" onclick=\"openSubmitModal('poet')\">✏️ प्रोफ़ाइल व कवि चित्र संपादित करें</button></div>"
      : ("<div class=\"empty-box\"><p style=\"margin:0 0 8px;\">इस ईमेल से अभी कोई कवि प्रोफ़ाइल जुड़ी नहीं है। आप नीचे से अपना नया खाता बना सकते हैं।</p>" +
         "<div style=\"font-size:12px; color:var(--text-muted); max-width:420px; margin:0 auto 10px; line-height:1.6;\">🔒 यदि आपकी पुरानी प्रोफ़ाइल मंच पर पहले से मौजूद है, तो सुरक्षा हेतु उसे केवल <b>एडमिन मण्डल</b> द्वारा लिंक किया जाता है — कृपया ‘संदेश’ टैब से एडमिन को अपना नाम व ईमेल भेजें।</div>" +
         "<button class=\"action-btn primary\" style=\"margin-top:4px;\" onclick=\"openSubmitModal('poet')\">✒️ नई प्रोफ़ाइल बनाएँ</button></div>");
  } else if (state.cornerSubTab === "network") {
    var followersCards = myFollowersList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-bottom:14px;\">" + myFollowersList.map(function(f) {
      var fPt = resolvePoetObjByNameOrId(f.followerName, f.followerPoetId);
      var fName = (fPt && fPt.name) || f.followerName || "रचनाकार";
      var fId = (fPt && fPt.id) || f.followerPoetId || "";
      var fAv = (fPt && fPt.photo) ? ("<img src=\"" + fPt.photo + "\">") : esc(initials(fName));
      return "<div class=\"person-card\" onclick=\"openPoetProfile(dec(\'" + arg(fName) + "\'))\"><div class=\"avatar-md\">" + fAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(fName) + "</div><div class=\"person-meta\">" + esc((fPt && fPt.city) || "काव्य चौपाल सदस्य") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(fName, fId, "padding:5px 11px; font-size:12px; border-radius:99px;") + "</div></div></div>";
    }).join("") + "</div>") : "<div class=\"empty-box\" style=\"margin-bottom:14px;\">अभी आपको किसी ने फ़ॉलो नहीं किया है।</div>";

    var followingCards = myFollowingList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-bottom:14px;\">" + myFollowingList.map(function(f) {
      var tPt = resolvePoetObjByNameOrId(f.targetPoetName, f.targetPoetId);
      var tName = (tPt && tPt.name) || f.targetPoetName || "रचनाकार";
      var tId = (tPt && tPt.id) || f.targetPoetId || "";
      var tAv = (tPt && tPt.photo) ? ("<img src=\"" + tPt.photo + "\">") : esc(initials(tName));
      return "<div class=\"person-card\" onclick=\"openPoetProfile(dec(\'" + arg(tName) + "\'))\"><div class=\"avatar-md\">" + tAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(tName) + "</div><div class=\"person-meta\">" + esc((tPt && tPt.city) || "काव्य चौपाल रचनाकार") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(tName, tId, "padding:5px 11px; font-size:12px; border-radius:99px;") + "</div></div></div>";
    }).join("") + "</div>") : "<div class=\"empty-box\" style=\"margin-bottom:14px;\">आपने अभी किसी कवि को फ़ॉलो नहीं किया है।</div>";

    var discoverPoets = getAllPoetObjects().filter(function(pt) {
      var r = getFollowRelationState(pt.name, pt.id);
      return !r.isSelf && !r.isFollowing;
    }).slice(0, 6);
    var discoverHtml = discoverPoets.length ? ("<h3 class=\"section-title\">✨ अन्य रचनाकारों से जुड़ें</h3><div class=\"cards-grid two-col\">" + discoverPoets.map(function(pt) {
      var pAv = pt.photo ? ("<img src=\"" + pt.photo + "\">") : esc(initials(pt.name));
      return "<div class=\"person-card\" onclick=\"openPoetProfile(dec(\'" + arg(pt.name) + "\'))\"><div class=\"avatar-md\">" + pAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(pt.name) + "</div><div class=\"person-meta\">📍 " + esc(pt.city || "भारत") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(pt.name, pt.id, "padding:5px 11px; font-size:12px; border-radius:99px;") + "</div></div></div>";
    }).join("") + "</div>") : "";

    var _netMode = (state.cornerNetworkMode === "following") ? "following" : "followers";
    var _netToggleBar =
      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:13px;\">" +
        "<button type=\"button\" class=\"kc-corner-tab-pill " + (_netMode === "followers" ? "active" : "") + "\" onclick=\"openCornerFollowList('followers')\">👥 फ़ॉलोअर्स (" + myFollowersList.length + ")</button>" +
        "<button type=\"button\" class=\"kc-corner-tab-pill " + (_netMode === "following" ? "active" : "") + "\" onclick=\"openCornerFollowList('following')\">✨ फ़ॉलोइंग (" + myFollowingList.length + ")</button>" +
      "</div>";
    subHtml = _netToggleBar + (_netMode === "following"
      ? ("<h3 class=\"section-title\">✨ जिन्हें मैं फ़ॉलो कर रहा हूँ (" + myFollowingList.length + ")</h3>" + followingCards)
      : ("<h3 class=\"section-title\">👥 मुझे फ़ॉलो करने वाले कवि/सदस्य (" + myFollowersList.length + ")</h3>" + followersCards)) +
      discoverHtml;
  } else {
    subHtml =
      "<div class=\"form-box\">" +
        "<h3 class=\"section-title\" style=\"margin-bottom:8px;\">✉️ एडमिन टीम को संदेश भेजें</h3>" +
        "<div class=\"field\"><label>विषय चुनें (ड्रॉप-डाउन)</label>" +
          "<select id=\"msg-subject-sel\">" + MSG_SUBJECT_OPTIONS.map(function(s) { return "<option value=\"" + esc(s) + "\">" + esc(s) + "</option>"; }).join("") + "</select>" +
        "</div>" +
        "<div class=\"field\"><label>आपका संदेश *</label><textarea id=\"msg-body-in\" placeholder=\"अपनी बात, सुझाव या अनुरोध यहाँ लिखें...\"></textarea></div>" +
        "<button class=\"action-btn primary\" style=\"width:100%;\" onclick=\"sendMemberMessageToAdmin()\">📤 एडमिन मण्डल को भेजें</button>" +
      "</div>" +
      "<h3 class=\"section-title\">📨 मेरे भेजे गए संदेश (" + myMessages.length + ")</h3>" +
      (myMessages.length ? myMessages.map(function(m) {
        return "<div class=\"msg-bubble-card\">" +
          "<div style=\"display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;\">" +
            "<span class=\"genre-tag\">" + esc(m.subject || "संदेश") + "</span>" +
            "<span style=\"font-size:11.5px; color:var(--text-muted);\">" + formatTimeHi(m.createdAt) + " • " + (m.adminReply ? "✅ उत्तर प्राप्त" : "⏳ एडमिन को भेजा गया") + "</span>" +
          "</div>" +
          "<p class=\"font-literary\" style=\"margin:8px 0 0; font-size:14px; white-space:pre-line;\">" + esc(m.body) + "</p>" +
          (m.adminReply ? ("<div class=\"admin-reply-box\"><strong>👑 एडमिन टीम का उत्तर:</strong><br/>" + esc(m.adminReply) + "</div>") : "") +
        "</div>";
      }).join("") : "<div class=\"empty-box\">आपने अभी एडमिन टीम को कोई संदेश नहीं भेजा है।</div>");
  }

  box.innerHTML = _unclaimedClaimHtml + _quickPhotoBannerHtml +
    "<div class=\"corner-hero\">" +
      "<div class=\"profile-top\">" +
        "<div class=\"avatar-lg\">" + av + "</div>" +
        "<div style=\"min-width:0;\">" +
          "<div style=\"font-size:11.5px; color:#F3D47E; letter-spacing:1px;\">🏛️ मेरा निजी साहित्यिक कॉर्नर</div>" +
          "<h2 class=\"profile-name\">" + esc(memberName) + "</h2>" +
          "<div class=\"profile-sub\">" + esc((prof && prof.occupation) || "काव्य चौपाल सदस्य") + (prof && prof.city ? (" • 📍 " + esc(prof.city)) : "") + "</div>" +
          "<div style=\"font-size:11.5px; color:rgba(255,248,234,0.78); margin-top:3px;\">✉️ " + esc(em) + "</div>" +
        "</div>" +
      "</div>" +
      "<div class=\"corner-stats-grid\" style=\"grid-template-columns:repeat(4, 1fr);\">" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;\" onclick=\"setCornerSubTab(\'poems\')\"><div class=\"corner-stat-num\">" + myPublishedPoems.length + "</div><div class=\"corner-stat-lbl\">रचनाएँ</div></div>" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;" + (state.cornerSubTab === "network" && (state.cornerNetworkMode || "followers") === "followers" ? "border-color:#FEF08A;background:rgba(254,240,138,0.18);" : "") + "\" onclick=\"openCornerFollowList(\'followers\')\"><div class=\"corner-stat-num\">" + myFollowersList.length + "</div><div class=\"corner-stat-lbl\">फ़ॉलोअर्स</div></div>" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;" + (state.cornerSubTab === "network" && state.cornerNetworkMode === "following" ? "border-color:#FEF08A;background:rgba(254,240,138,0.18);" : "") + "\" onclick=\"openCornerFollowList(\'following\')\"><div class=\"corner-stat-num\">" + myFollowingList.length + "</div><div class=\"corner-stat-lbl\">फ़ॉलोइंग</div></div>" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;\" onclick=\"setCornerSubTab(\'messages\')\"><div class=\"corner-stat-num\">" + myMessages.length + "</div><div class=\"corner-stat-lbl\">संवाद</div></div>" +
      "</div>" +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
        "<button class=\"action-btn gold\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"openSubmitModal(\'poem\')\">✍️ नई रचना पोस्ट करें</button>" +
        "<button class=\"action-btn\" style=\"padding:8px 13px; font-size:12.5px; background:rgba(255,255,255,0.14); color:#FFF8EA; border-color:rgba(243,212,126,0.5);\" onclick=\"openSubmitModal(\'poet\')\">🖼️ प्रोफ़ाइल व चित्र</button>" +
      "</div>" +
    "</div>" +
    "<div class=\"admin-tabs\" style=\"justify-content:center;\">" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "poems" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'poems\')\">📜 मेरी रचनाएँ</button>" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "network" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'network\')\">🤝 फ़ॉलो व फ़ॉलोबैक (" + myFollowersList.length + ")</button>" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "bio" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'bio\')\">👤 मेरा विवरण</button>" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "messages" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'messages\')\">✉️ संदेश</button>" +
    "</div>" +
    subHtml;

  try {
    var sf = document.createElement("div");
    sf.style.cssText = "margin-top:14px;padding:11px 13px;border-radius:14px;background:var(--bg-elevated);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;";
    sf.innerHTML =
      '<span style="color:var(--text-muted);font-weight:700;">🛡️ खाता सुरक्षा व गोपनीयता</span>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<a class="sm-btn" style="text-decoration:none;" href="https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/privacy" target="_blank" rel="noopener">📜 गोपनीयता नीति</a>' +
        '<button type="button" class="sm-btn" onclick="if(typeof kcOpenBlockedUsersModal===\'function\')kcOpenBlockedUsersModal()">🚫 ब्लॉक सूची</button>' +
        '<button type="button" class="sm-btn del" onclick="if(typeof kcRequestInAppAccountDeletion===\'function\')kcRequestInAppAccountDeletion()">🗑️ खाता हटाएँ</button>' +
      '</div>';
    box.appendChild(sf);
  } catch (e) {}
}

function sendMemberMessageToAdmin() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var subj = (document.getElementById("msg-subject-sel") || { value: "संदेश" }).value;
  var bodyEl = document.getElementById("msg-body-in");
  var bodyTxt = (bodyEl ? bodyEl.value : "").trim();
  if (!bodyTxt) { showToast("कृपया अपना संदेश लिखें"); return; }
  var em = state.currentUser.email;
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var senderName = prof ? prof.name : (state.currentUser.displayName || em);
  var id = "msg_" + Date.now();
  var item = {
    id: id,
    senderName: senderName,
    senderEmail: em,
    subject: subj,
    body: bodyTxt,
    adminReply: "",
    createdAt: Date.now()
  };
  state.messages.unshift(item);
  if (bodyEl) bodyEl.value = "";
  cloudSaveDoc("messages", id, item).then(function() {
    if (typeof renderMyCorner === "function") try { renderMyCorner(); } catch (e) {}
    renderAll();
    showToast("आपका संदेश एडमिन टीम को भेज दिया गया ✉️");
  });
}

/* ================= MANCH HUB & PDF EBOOK LIBRARY ================= */
function renderManchHub() {
  var mSub = state.manchSub || "events";
  if (mSub === "events") renderEventsPane();
  else if (mSub === "videos") renderVideosPane();
  else if (mSub === "competition") renderCompetitionPane();
  else if (mSub === "ebooks") renderEbooksPane();
  else if (mSub === "matra") renderMatraPane();
  else if (mSub === "antakshari") renderAntakshariPane();
  var sb = document.getElementById("manch-studio");
  if (sb && mSub !== "studio") sb.style.display = "none";
}
function renderEventsPane() {
  var box = document.getElementById("manch-events"); if (!box) return;
  box.innerHTML = "<div class=\"section-head\" style=\"margin-top:0;\"><h2 class=\"section-title\">📅 आगामी कार्यक्रम</h2><span class=\"section-hint\">" + state.events.length + "</span></div><div class=\"cards-grid\">" + state.events.map(function(e) {
    return "<article class=\"event-card\"><div class=\"event-body\"><h3 class=\"poem-card-title\">" + esc(e.title) + "</h3><div class=\"event-meta-row\"><span class=\"event-meta-pill\">🗓️ " + esc(e.date || "") + "</span><span class=\"event-meta-pill\">⏰ " + esc(e.time || "") + "</span></div><p class=\"font-literary\" style=\"color:var(--text-muted);\">" + esc(e.description || "") + "</p>" + "<div style=\"display:flex;gap:7px;flex-wrap:wrap;margin-top:8px;\">" + (e.link ? ("<a class=\"action-btn primary\" href=\"" + esc(e.link) + "\" target=\"_blank\" rel=\"noopener noreferrer\">जुड़ें ↗</a>") : "") + "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 12px;font-size:12.5px;\" onclick=\"kcShareEntityLink('event', dec('" + arg(e.id || "") + "'), dec('" + arg(e.title || "") + "'), dec('" + arg((e.date || "") + " " + (e.time || "")) + "'))\">📲 शेयर करें</button></div>" + "</div></article>";
  }).join("") + "</div>";
}
window.kcFilterGridCardsInPlace = function(val, gridId, cardSel, countId, totalLabel) {
  var g = document.getElementById(gridId); if (!g) return;
  var q = String(val || "").trim();
  var cards = g.querySelectorAll(cardSel);
  var vis = 0;
  for (var i = 0; i < cards.length; i++) {
    var hay = (cards[i].getAttribute("data-kc-search") || cards[i].textContent || "");
    var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
    cards[i].style.display = ok ? "" : "none";
    if (ok) vis++;
  }
  var c = countId ? document.getElementById(countId) : null;
  if (c) c.textContent = q ? (vis + " / " + cards.length) : (cards.length + (totalLabel ? (" " + totalLabel) : ""));
};
function renderVideosPane() {
  var box = document.getElementById("manch-videos"); if (!box) return;
  box.innerHTML = "<div class=\"section-head\" style=\"margin-top:0;\"><h2 class=\"section-title\">🎬 वीडियो</h2><span id=\"manch-videos-cnt\" class=\"section-hint\">" + state.videos.length + "</span></div>" +
    "<div class=\"search-box\" style=\"margin:0 0 10px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"वीडियो शीर्षक, कवि या श्रेणी खोजें…\" oninput=\"kcFilterGridCardsInPlace(this.value,'manch-videos-grid','.video-card','manch-videos-cnt','')\" /></div>" +
    "<div id=\"manch-videos-grid\" class=\"cards-grid two-col\">" + state.videos.map(function(v) {
    var vidId = extractYouTubeId(v.url);
    var thumb = vidId ? ("https://img.youtube.com/vi/" + vidId + "/hqdefault.jpg") : "";
    return "<article class=\"video-card\" data-kc-search=\"" + esc((v.title || "") + " " + (v.lowerThirdPoet || "") + " " + (v.category || "") + " " + (v.description || "")) + "\" onclick=\"openVideoPlayer(dec(\'" + arg(v.id) + "\'))\"><div class=\"video-thumb-wrap\">" + (thumb ? ("<img src=\"" + thumb + "\" alt=\"" + esc(v.title) + "\">") : "") + "<div class=\"play-overlay\"><div class=\"play-circle\">▶</div></div></div><div class=\"video-body\"><h3 class=\"poem-card-title\" style=\"font-size:17px;\">" + esc(v.title) + "</h3></div></article>";
  }).join("") + "</div>";
}
function openVideoPlayer(id) {
  var v = (typeof state !== "undefined" && Array.isArray(state.videos))
    ? state.videos.find(function(x) { return x && x.id === id; })
    : null;
  var st = window.chaupalStudioState || {};
  if (!v && (id === "live_broadcast_current" || st.isLiveOnApp)) {
    v = {
      id: "live_broadcast_current",
      title: st.liveTitle || "काव्य चौपाल — सजीव काव्य प्रसारण",
      url: st.liveStreamUrl || "",
      category: "🔴 LIVE • " + (st.platform || "काव्य चौपाल ऐप लाइव"),
      isLive: true,
      description: "काव्य चौपाल सजीव प्रसारण मंच"
    };
  }
  if (!v) return;

  var modalEl = document.getElementById("video-modal");
  var bodyEl = document.getElementById("video-modal-body");
  var titleEl = document.getElementById("video-modal-title");
  if (titleEl) titleEl.textContent = v.title || "🎬 काव्य चौपाल प्रसारण";
  if (!bodyEl || !modalEl) return;

  var rawUrl = String(v.url || "").trim();
  var vidId = typeof extractYouTubeId === "function" ? extractYouTubeId(rawUrl) : "";
  var lowerUrl = rawUrl.toLowerCase();
  var isFb = lowerUrl.indexOf("facebook.com/") !== -1 || lowerUrl.indexOf("fb.watch/") !== -1;
  var isDirectMedia = rawUrl.indexOf("blob:") === 0 || rawUrl.indexOf("data:video/") === 0 || rawUrl.indexOf("firebasestorage.googleapis.com") !== -1 || /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(rawUrl);

  var ltPoet = v.lowerThirdPoet || st.lowerThirdPoet || "";
  var ltCity = v.lowerThirdCity || st.lowerThirdCity || "";
  var ltPoem = v.lowerThirdPoem || st.lowerThirdPoem || "";
  var ltGuest = v.guestPoetName || st.guestPoetName || "";

  var ltHtml = "";
  if (ltPoet || ltPoem || ltGuest) {
    ltHtml =
      "<div style=\"padding:10px 14px; border-radius:14px; margin-bottom:12px; background:linear-gradient(90deg, rgba(91,17,24,0.95), rgba(142,75,10,0.92)); border:1.5px solid #F7DC8B; color:#FFF9EC;\">" +
        "<div style=\"font-size:15px; font-weight:800; color:#F7DC8B;\">✒️ " + esc(ltPoet || "काव्य चौपाल") + (ltCity ? (" <span style='font-size:12px; color:#FFFDF7;'>(" + esc(ltCity) + ")</span>") : "") + "</div>" +
        "<div style=\"font-size:12.5px; color:#FCE49C;\">📜 " + esc(ltPoem || "सजीव काव्य पाठ") + (ltGuest ? (" • 🤝 सह-कवि: " + esc(ltGuest)) : "") + "</div>" +
      "</div>";
  }

  var playerHtml = "";
  if (vidId) {
    playerHtml = "<div class=\"yt-embed-box\"><iframe src=\"https://www.youtube.com/embed/" + vidId + "?autoplay=1&rel=0\" allow=\"autoplay; encrypted-media; picture-in-picture\" allowfullscreen></iframe></div>";
  } else if (isFb) {
    var fbSrc = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(rawUrl) + "&show_text=false&autoplay=true";
    playerHtml = "<div class=\"yt-embed-box\"><iframe src=\"" + fbSrc + "\" allow=\"autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share\" allowfullscreen></iframe></div>";
  } else if (isDirectMedia) {
    playerHtml = "<div class=\"yt-embed-box\" style=\"background:#11090C; display:flex; align-items:center; justify-content:center;\"><video src=\"" + esc(rawUrl) + "\" controls autoplay playsinline style=\"width:100%; height:100%; object-fit:contain;\"></video></div>";
  } else if (st.isLiveOnApp && st.cameraStream) {
    playerHtml =
      "<div class=\"yt-embed-box\" style=\"background:#11090C; display:flex; flex-direction:column; align-items:center; justify-content:center;\">" +
        "<video id=\"viewer-local-stage-video\" autoplay playsinline controls style=\"width:100%; height:100%; object-fit:cover;\"></video>" +
      "</div>";
  } else if (v.isLive) {
    playerHtml =
      "<div style=\"padding:12px; border-radius:18px; background:linear-gradient(155deg, #2B070D 0%, #140B08 100%); border:2px solid #F7DC8B; color:#FFF9EC; margin-bottom:12px; text-align:center;\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<span style=\"display:inline-flex; align-items:center; gap:7px; padding:4px 12px; border-radius:999px; background:rgba(239,68,68,0.24); border:1px solid #FCA5A5; color:#FCA5A5; font-size:12px; font-weight:800;\"><span style=\"width:9px; height:9px; border-radius:50%; background:#EF4444; animation:livePulse 1.2s infinite; display:inline-block;\"></span>LIVE • सजीव प्रसारण</span>" +
          "<span id=\"viewer-live-stream-quality\" style=\"font-size:11.5px; padding:3px 10px; border-radius:999px; background:rgba(247,220,139,0.16); border:1px solid rgba(247,220,139,0.5); color:#FCE49C; font-weight:700;\">⚡ HD स्ट्रीम जुड़ रहा है…</span>" +
        "</div>" +
        "<div id=\"viewer-live-stage-container\" style=\"position:relative; width:100%; aspect-ratio:16/9; max-height:72vh; min-height:240px; border-radius:14px; overflow:hidden; background:#090607; border:1.5px solid #F7DC8B; margin:0 auto 12px; display:flex; align-items:center; justify-content:center;\">" +
          "<video id=\"viewer-live-rtc-video\" autoplay playsinline controls style=\"position:absolute; inset:0; z-index:5; width:100%; height:100%; object-fit:contain; background:#090607; display:none;\"></video>" +
          "<img id=\"viewer-live-relay-img\" alt=\"लाइव फ़ीड\" style=\"position:absolute; inset:0; z-index:2; width:100%; height:100%; object-fit:contain; background:#090607; display:none;\" />" +
          "<button id=\"viewer-unmute-btn\" type=\"button\" onclick=\"unmuteViewerLiveVideo()\" style=\"display:none; position:absolute; top:12px; right:12px; z-index:20; padding:7px 13px; border-radius:999px; background:rgba(123,22,32,0.94); color:#F7DC8B; border:1.5px solid #F7DC8B; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,0.45);\">🔊 आवाज़ चालू करें</button>" +
          "<div id=\"viewer-live-rtc-placeholder\" style=\"padding:16px; font-size:13px; color:#FCE49C; line-height:1.55;\">📡 होस्ट के कैमरे व माइक से स्मूद HD स्ट्रीम जुड़ रहा है…<br/><span style=\"font-size:11.5px; color:rgba(255,249,236,0.75);\">(2–4 सेकंड में सीधा ऑडियो व वीडियो प्रारंभ होगा)</span></div>" +
        "</div>" +
        "<div class=\"font-royal\" style=\"font-size:19px; color:#F7DC8B; margin-bottom:5px;\">" + esc(v.title || "सजीव काव्य प्रसारण") + "</div>" +
        "<div style=\"font-size:12.5px; color:rgba(255,249,236,0.88); margin-bottom:12px; line-height:1.5;\">" + esc(v.description || "काव्य चौपाल मंच पर सजीव सत्र जारी है।") + "</div>" +
        "<div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn gold\" onclick=\"connectViewerToLiveStream()\">🔄 स्ट्रीम पुनः जोड़ें</button>" +
          "<button type=\"button\" class=\"sm-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"toggleViewerLiveFullscreen()\">⛶ पूरी स्क्रीन</button>" +
          "<button type=\"button\" class=\"action-btn primary\" onclick=\"closeVideoModal(); if(typeof chaupalSocialState!=='undefined'){chaupalSocialState.subTab='call';} if(typeof switchTab==='function')switchTab('social');\">🎙️ लाइव कॉन्फ्रेंस कक्ष</button>" +
        "</div>" +
      "</div>";
    setTimeout(function() {
      if (typeof connectViewerToLiveStream === "function") connectViewerToLiveStream();
    }, 80);
  } else {
    playerHtml =
      "<div style=\"padding:18px; border-radius:16px; background:var(--bg-elevated); border:1.5px solid var(--gold); margin-bottom:12px; text-align:center;\">" +
        "<div style=\"font-size:15px; font-weight:700; color:var(--primary); margin-bottom:6px;\">🎬 प्रसारण विवरण</div>" +
        "<div style=\"font-size:13px; color:var(--text-muted); margin-bottom:12px;\">" + (rawUrl ? ("लिंक: " + esc(rawUrl)) : "इस प्रसारण का लिंक उपलब्ध नहीं है।") + "</div>" +
        (rawUrl ? ("<a class=\"action-btn gold\" href=\"" + esc(rawUrl) + "\" target=\"_blank\" rel=\"noopener noreferrer\">प्रसारण खोलें ↗</a>") : "") +
      "</div>";
  }

  var daadBarHtml =
    "<div class=\"daad-bar\" style=\"margin-top:10px;\">" +
      "<button type=\"button\" class=\"daad-btn\" onclick=\"if(typeof sendStudioStageDaad==='function')sendStudioStageDaad('👏', 'वाह-वाह')\">👏 वाह-वाह</button>" +
      "<button type=\"button\" class=\"daad-btn\" onclick=\"if(typeof sendStudioStageDaad==='function')sendStudioStageDaad('🌹', 'अद्भुत')\">🌹 अद्भुत</button>" +
      "<button type=\"button\" class=\"daad-btn\" onclick=\"if(typeof sendStudioStageDaad==='function')sendStudioStageDaad('🪔', 'नमन')\">🪔 नमन</button>" +
    "</div>";

  bodyEl.innerHTML =
    ltHtml +
    playerHtml +
    "<h3 class=\"font-royal\" style=\"margin:8px 0 6px; color:var(--primary);\">" + esc(v.title) + "</h3>" +
    (v.description ? ("<p style=\"font-size:13.5px; color:var(--text-muted); margin:0 0 8px;\">" + esc(v.description) + "</p>") : "") +
    daadBarHtml;

  if (!vidId && !isFb && !isDirectMedia && st.isLiveOnApp && st.cameraStream) {
    setTimeout(function() {
      var vv = document.getElementById("viewer-local-stage-video");
      if (vv && st.cameraStream) {
        vv.srcObject = st.cameraStream;
        vv.muted = true;
        vv.defaultMuted = true;
        vv.volume = 0;
        vv.play().catch(function() {});
      }
    }, 50);
  }

  try {
    if (!modalEl.classList.contains("open") && typeof pushAppView === "function") {
      pushAppView("video");
    }
  } catch (e) {}
  modalEl.classList.add("open");
}

function openVideoModal(id) {
  if (typeof window.openVideoPlayer === "function") return window.openVideoPlayer(id);
  openVideoPlayer(id);
}
window.openVideoModal = openVideoModal;
window.openVideoPlayer = openVideoPlayer;
function closeVideoModal(fromPop) { var b = document.getElementById("video-modal-body"); if (b) b.innerHTML = ""; closeModal("video-modal", fromPop); }
function renderCompetitionPane() {
  var box = document.getElementById("manch-competition"); if (!box) return;
  var c = state.competition || DEFAULT_COMPETITION;
  box.innerHTML = "<div class=\"comp-hero\"><h2 class=\"font-royal\" style=\"color:#F7DC8B;\">" + esc(c.title) + "</h2><div class=\"prize-grid\"><div class=\"prize-box\"><div class=\"prize-rank\">🥇 प्रथम</div><div class=\"prize-val\">" + esc(c.prize1) + "</div></div><div class=\"prize-box\"><div class=\"prize-rank\">🥈 द्वितीय</div><div class=\"prize-val\">" + esc(c.prize2) + "</div></div><div class=\"prize-box\"><div class=\"prize-rank\">🥉 तृतीय</div><div class=\"prize-val\">" + esc(c.prize3) + "</div></div></div>" + (c.registerLink ? ("<a class=\"action-btn gold\" href=\"" + esc(c.registerLink) + "\" target=\"_blank\" rel=\"noopener noreferrer\">पंजीकरण करें ↗</a>") : "") + "</div><div class=\"about-card\"><h3 class=\"section-title\">📋 नियम</h3><p>" + esc(c.rules) + "</p></div>";
}

function renderEbooksPane() {
  var box = document.getElementById("manch-ebooks"); if (!box) return;
  var cats = ["सभी"].concat(EBOOK_CATEGORY_OPTIONS);
  var filtered = state.ebooks.filter(function(b) {
    return state.ebookCategoryFilter === "सभी" || (b.category || "साझा काव्य संकलन") === state.ebookCategoryFilter;
  });
  box.innerHTML =
    "<div class=\"section-head\" style=\"margin-top:0;\">" +
      "<h2 class=\"section-title\">📚 पुस्तक एवं PDF लाइब्रेरी</h2>" +
      "<div style=\"display:flex;align-items:center;gap:6px;\"><span id=\"manch-ebooks-cnt\" class=\"section-hint\">" + filtered.length + " पुस्तकें</span>" +
      (window.kcIsUserVerifiedAdmin() ? "<button class=\"sm-btn kc-admin-only\" onclick=\"openAdminStudio(); setAdminTab(\'ebooks\')\">+ PDF पुस्तक जोड़ें</button>" : "") + "</div>" +
    "</div>" +
    "<div class=\"field\"><select onchange=\"state.ebookCategoryFilter=this.value; renderEbooksPane()\">" +
      cats.map(function(c) { return "<option value=\"" + esc(c) + "\" " + (state.ebookCategoryFilter === c ? "selected" : "") + ">" + (c === "सभी" ? "📚 सभी श्रेणियाँ (ड्रॉप-डाउन)" : ("📖 श्रेणी: " + esc(c))) + "</option>"; }).join("") +
    "</select></div>" +
    "<div class=\"search-box\" style=\"margin:0 0 10px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"पुस्तक का नाम, लेखक या श्रेणी खोजें…\" oninput=\"kcFilterGridCardsInPlace(this.value,'manch-ebooks-grid','.poem-card,.ebook-card,article','manch-ebooks-cnt','पुस्तकें')\" /></div>" +
    "<div id=\"manch-ebooks-grid\" class=\"cards-grid\">" + (filtered.length ? filtered.map(function(b) {
      var hasPdf = !!(b.hasUniversalPdf || b.pdfUrl || b.hasLocalPdf || b.pdfData || (b.link && /\.pdf(\?|$)/i.test(b.link)));
      var btnHtml = (b.hasUniversalPdf || b.pdfUrl || b.hasLocalPdf || b.pdfData)
        ? ("<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12.5px;\" onclick=\"openPdfReader(dec(\'" + arg(b.id) + "\'))\">📖 इन-ऐप PDF पढ़ें" + (b.pdfSizeKb ? (" (" + b.pdfSizeKb + " KB)") : "") + "</button>" +
            ((b.pdfUrl && b.pdfUrl.indexOf("http") === 0) ? ("<a class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12.5px;\" href=\"" + esc(b.pdfUrl) + "\" target=\"_blank\" rel=\"noopener\">⬇️ PDF खोलें ↗</a>") : "") +
           "</div>")
        : (b.link ? ("<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            (hasPdf ? ("<button class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12.5px;\" onclick=\"openPdfReader(dec(\'" + arg(b.id) + "\'))\">📖 PDF पढ़ें</button>") : "") +
            "<a class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12.5px;\" href=\"" + esc(b.link) + "\" target=\"_blank\" rel=\"noopener noreferrer\">पुस्तक खोलें ↗</a>" +
           "</div>") : "");
      return "<article class=\"ebook-card\" data-kc-search=\"" + esc((b.title || "") + " " + (b.author || "") + " " + (b.category || "") + " " + (b.description || "")) + "\">" +
        "<div class=\"ebook-cover\"><div style=\"font-size:22px; margin-bottom:4px;\">📕</div><div class=\"font-royal\" style=\"font-size:12.5px;\">" + esc(b.title) + "</div></div>" +
        "<div class=\"ebook-info\">" +
          "<div>" +
            "<span class=\"genre-tag\" style=\"margin-bottom:5px;\">" + esc(b.category || "साझा काव्य संकलन") + (b.pdfData ? " • PDF" : "") + "</span>" +
            "<h3 class=\"poem-card-title\" style=\"font-size:17.5px;\">" + esc(b.title) + "</h3>" +
            "<div style=\"font-size:12.5px; color:var(--primary); font-weight:600;\">✒️ " + esc(b.author || "") + "</div>" +
            (b.description ? ("<p style=\"font-size:13px; color:var(--text-muted); margin:5px 0 0;\">" + esc(b.description) + "</p>") : "") +
          "</div>" +
          btnHtml +
          "<div style=\"margin-top:6px;\"><button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); kcShareEntityLink('ebook', dec('" + arg(b.id) + "'), dec('" + arg(b.title || "") + "'), dec('" + arg(b.author || "") + "'))\">📲 पुस्तक लिंक शेयर</button></div>" +
          ((state.adminUnlocked || (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()))
            ? ("<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; padding-top:7px; border-top:1px dashed var(--border);\">" +
                "<button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); openAdminStudio(); setAdminTab('ebooks'); editEbook(dec('" + arg(b.id) + "'))\">✏️ संपादित (Admin)</button>" +
                "<button type=\"button\" class=\"sm-btn del\" onclick=\"event.stopPropagation(); deleteEbook(dec('" + arg(b.id) + "'))\">🗑️ पीडीएफ हटाएँ (Admin)</button>" +
               "</div>")
            : "") +
        "</div>" +
      "</article>";
    }).join("") : "<div class=\"empty-box\">इस श्रेणी में अभी कोई पुस्तक उपलब्ध नहीं है।</div>") + "</div>";
}

var currentPdfDoc = null;
var currentPdfPage = 1;
var currentPdfScale = 1.0;
var currentPdfSharpMode = true;
var pdfTouchStartX = 0;
var pdfRenderSeq = 0;

function togglePdfSharpMode() {
  currentPdfSharpMode = !currentPdfSharpMode;
  var btn = document.getElementById("pdf-sharp-btn");
  if (btn) btn.textContent = currentPdfSharpMode ? "✨ UltraHD" : "📄 सामान्य";
  if (currentPdfDoc) renderSingleBookPage(currentPdfPage, null);
}

function applyZoomVisuals() {
  var zLbl = document.getElementById("pdf-zoom-lbl");
  if (zLbl) zLbl.textContent = Math.round(currentPdfScale * 100) + "%";
  var card = document.getElementById("active-book-card");
  if (card) {
    card.style.transformOrigin = "top center";
    card.style.transform = currentPdfScale === 1.0 ? "" : ("scale(" + currentPdfScale + ")");
    card.style.marginBottom = currentPdfScale > 1.0 ? Math.round((currentPdfScale - 1) * 320 + 24) + "px" : "12px";
  }
}

function renderSingleBookPage(pageNum, direction) {
  var stage = document.getElementById("pdf-pages-container");
  if (!stage || !currentPdfDoc) return;
  var seq = ++pdfRenderSeq;
  var totalPages = currentPdfDoc.numPages;
  currentPdfPage = Math.max(1, Math.min(totalPages, pageNum));

  var ind = document.getElementById("book-page-ind");
  if (ind) ind.textContent = "पृष्ठ " + currentPdfPage + " / " + totalPages;

  var prevBtn = document.getElementById("book-prev-btn");
  var nextBtn = document.getElementById("book-next-btn");
  if (prevBtn) prevBtn.disabled = currentPdfPage <= 1;
  if (nextBtn) nextBtn.disabled = currentPdfPage >= totalPages;

  var containerWidth = Math.max(280, (stage.clientWidth || 360) - 18);
  currentPdfDoc.getPage(currentPdfPage).then(function(page) {
    if (seq !== pdfRenderSeq) return;
    var unscaled = page.getViewport({ scale: 1 });
    var baseScale = containerWidth / unscaled.width;

    // Ultra HD super-sampling (>= 2.5x up to 3.5x) so zooming in stays razor-sharp
    var uhdMultiplier = currentPdfSharpMode ? Math.max(2.6, Math.min(3.5, (window.devicePixelRatio || 2) * 1.4)) : 1.5;
    var renderViewport = page.getViewport({ scale: baseScale * uhdMultiplier });

    stage.innerHTML = "";
    var card = document.createElement("div");
    card.id = "active-book-card";
    card.className = "book-flip-card" + (currentPdfSharpMode ? " sharp-contrast" : "") + (direction === "next" ? " flip-next" : (direction === "prev" ? " flip-prev" : ""));
    card.addEventListener("touchstart", function(ev) {
      if (ev.touches && ev.touches[0]) pdfTouchStartX = ev.touches[0].clientX;
    }, { passive: true });
    card.addEventListener("touchend", function(ev) {
      if (!ev.changedTouches || !ev.changedTouches[0]) return;
      var diff = ev.changedTouches[0].clientX - pdfTouchStartX;
      if (diff < -45 && currentPdfPage < totalPages) turnBookPage(1);
      else if (diff > 45 && currentPdfPage > 1) turnBookPage(-1);
    }, { passive: true });

    var topBar = document.createElement("div");
    topBar.style.cssText = "display:flex; justify-content:space-between; align-items:center; font-size:11.5px; font-weight:700; color:#6B111B; padding:2px 6px 6px;";
    topBar.innerHTML = "<span>📖 बाएँ से दाएँ पन्ना पलटें • UltraHD</span><span>पृष्ठ " + currentPdfPage + " / " + totalPages + "</span>";

    var canvas = document.createElement("canvas");
    canvas.width = Math.round(renderViewport.width);
    canvas.height = Math.round(renderViewport.height);
    canvas.style.cssText = "width:100%; height:auto; display:block; border-radius:8px; cursor:pointer; background:#fff;";
    canvas.addEventListener("click", function(ev) {
      if (currentPdfScale > 1.05) return;
      var rect = canvas.getBoundingClientRect();
      var clickX = ev.clientX - rect.left;
      if (clickX > rect.width * 0.45 && currentPdfPage < totalPages) turnBookPage(1);
      else if (clickX <= rect.width * 0.45 && currentPdfPage > 1) turnBookPage(-1);
    });

    card.appendChild(topBar);
    card.appendChild(canvas);
    stage.appendChild(card);
    applyZoomVisuals();

    var ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    page.render({ canvasContext: ctx, viewport: renderViewport, intent: "display" }).promise.then(function() {
      if (seq !== pdfRenderSeq) return;
      requestAnimationFrame(function() {
        card.classList.remove("flip-next");
        card.classList.remove("flip-prev");
      });
    });
  });
}

function turnBookPage(delta) {
  if (!currentPdfDoc) return;
  var nextP = currentPdfPage + delta;
  if (nextP < 1 || nextP > currentPdfDoc.numPages) return;
  currentPdfScale = 1.0;
  var dir = delta > 0 ? "next" : "prev";
  renderSingleBookPage(nextP, dir);
}

function jumpBookPage(val) {
  if (!currentPdfDoc) return;
  var num = parseInt(val, 10);
  if (!isNaN(num) && num >= 1 && num <= currentPdfDoc.numPages) {
    currentPdfScale = 1.0;
    renderSingleBookPage(num, num > currentPdfPage ? "next" : "prev");
  }
}

function zoomPdfReader(delta) {
  currentPdfScale = Math.max(0.75, Math.min(2.0, Number((currentPdfScale + delta).toFixed(2))));
  applyZoomVisuals();
  showToast("ज़ूम: " + Math.round(currentPdfScale * 100) + "%");
}

function openPdfReader(id) {
  var b = state.ebooks.find(function(x) { return x.id === id; });
  if (!b) return;
  currentPdfDoc = null;
  currentPdfPage = 1;
  currentPdfScale = 1.0;
  document.getElementById("pdf-modal-title").textContent = "📖 " + b.title;
  document.getElementById("pdf-modal-body").innerHTML =
    "<div class=\"book-nav-bar\">" +
      "<div style=\"display:flex; gap:6px; align-items:center;\">" +
        "<button id=\"book-prev-btn\" class=\"sm-btn\" onclick=\"turnBookPage(-1)\" disabled>◀ पिछला पन्ना</button>" +
        "<span id=\"book-page-ind\" class=\"book-page-indicator\">पृष्ठ 1 / …</span>" +
        "<button id=\"book-next-btn\" class=\"sm-btn\" onclick=\"turnBookPage(1)\" disabled>अगला पन्ना ▶</button>" +
      "</div>" +
      "<div style=\"display:flex; gap:6px; align-items:center; flex-wrap:wrap;\">" +
        "<button id=\"pdf-sharp-btn\" class=\"sm-btn\" onclick=\"togglePdfSharpMode()\">✨ HD स्पष्ट</button>" +
        "<button class=\"sm-btn\" onclick=\"zoomPdfReader(-0.15)\">🔍-</button>" +
        "<span id=\"pdf-zoom-lbl\" style=\"font-size:12px; font-weight:700; min-width:42px; text-align:center;\">100%</span>" +
        "<button class=\"sm-btn\" onclick=\"zoomPdfReader(0.15)\">🔍+</button>" +
        "<div id=\"pdf-dl-slot\"></div>" +
      "</div>" +
    "</div>" +
    "<div id=\"pdf-pages-container\" class=\"book-stage-wrap\"><div class=\"empty-box\">📖 पुस्तक के पन्ने तैयार हो रहे हैं...</div></div>";

  if (!document.getElementById("pdf-modal").classList.contains("open")) pushAppView("pdf");
  document.getElementById("pdf-modal").classList.add("open");

  loadPdfRecordFromIndexedDb(id).then(function(rawRecord) {
    var dlSlot = document.getElementById("pdf-dl-slot");
    var pagesWrap = document.getElementById("pdf-pages-container");
    if (!pagesWrap) return;

    var setupDownloadLink = function(urlStr) {
      if (!dlSlot || !urlStr) return;
      dlSlot.innerHTML = "<a class=\"action-btn gold\" style=\"padding:5px 10px; font-size:11.5px;\" href=\"" + esc(urlStr) + "\" target=\"_blank\" rel=\"noopener\">⬇️ PDF ↗</a>";
    };

    var loadWithPdfJs = function(sourceArg, attempt) {
      var tries = attempt || 0;
      if (!window.pdfjsLib) {
        if (tries === 4 && !window.KC_PLAY_STORE_BUILD && !document.getElementById("kc-pdfjs-fallback-script")) {
          try {
            var scPdf = document.createElement("script");
            scPdf.id = "kc-pdfjs-fallback-script";
            scPdf.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
            document.head.appendChild(scPdf);
          } catch (e) {}
        }
        if (tries < 24) {
          if (tries === 0) pagesWrap.innerHTML = "<div class=\"empty-box\">⏳ PDF रेंडरर तैयार हो रहा है, कृपया प्रतीक्षा करें…</div>";
          setTimeout(function() {
            var modalNow = document.getElementById("pdf-modal");
            if (modalNow && modalNow.classList.contains("open")) loadWithPdfJs(sourceArg, tries + 1);
          }, 260);
          return;
        }
        pagesWrap.innerHTML = "<div class=\"empty-box\">PDF रेंडरर लोड नहीं हो सका। कृपया ऊपर से PDF डाउनलोड करके पढ़ें।</div>";
        return;
      }
      if (window.pdfjsLib.GlobalWorkerOptions) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = (window.KC_PLAY_STORE_BUILD || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) ? "./vendor/pdf.worker.min.js" : "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      }
      var loadingTask = window.pdfjsLib.getDocument(sourceArg);
      loadingTask.promise.then(function(pdfDoc) {
        currentPdfDoc = pdfDoc;
        renderSingleBookPage(1, null);
      }).catch(function() {
        pagesWrap.innerHTML = "<div class=\"empty-box\">यह PDF फ़ाइल पढ़ी नहीं जा सकी। कृपया दूसरी PDF फ़ाइल चुनें या डाउनलोड करें।</div>";
      });
    };

    var remotePdfUrl = (b.pdfUrl || b.link || "").trim();
    if (rawRecord instanceof Blob) {
      try { if (window._kcActivePdfBlobUrl) URL.revokeObjectURL(window._kcActivePdfBlobUrl); } catch (e) {}
      var bUrl = URL.createObjectURL(rawRecord);
      window._kcActivePdfBlobUrl = bUrl;
      setupDownloadLink(bUrl);
      rawRecord.arrayBuffer().then(function(buf) {
        loadWithPdfJs({ data: new Uint8Array(buf) });
      });
    } else if (typeof rawRecord === "string" && rawRecord.indexOf("data:application/pdf") === 0) {
      setupDownloadLink(rawRecord);
      try {
        var base64 = (rawRecord.split(",")[1] || "").replace(/\s+/g, "");
        var bin = atob(base64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        loadWithPdfJs({ data: bytes });
      } catch (ePdfB64) {
        pagesWrap.innerHTML = "<div class=\"empty-box\">यह PDF डेटा दूषित है। कृपया ऊपर से PDF डाउनलोड करके देखें।</div>";
      }
    } else if (b.pdfData) {
      setupDownloadLink(b.pdfData);
      loadWithPdfJs(b.pdfData);
    } else if (remotePdfUrl) {
      setupDownloadLink(remotePdfUrl);
      loadWithPdfJs(remotePdfUrl);
    } else {
      pagesWrap.innerHTML =
        "<div class=\"empty-box\">" +
          "<div style=\"font-size:15px; font-weight:700; color:var(--primary); margin-bottom:6px;\">यह PDF फ़ाइल केवल उसी डिवाइस के लोकल स्टोरेज में सहेजी गई थी</div>" +
          "<div style=\"font-size:13px; line-height:1.6;\">अन्य फ़ोन या डिवाइस पर हर पुस्तक खोलने के लिए एडमिन स्टूडियो में PDF अपलोड करते समय <strong>Firebase Storage</strong> सक्षम रखें या <strong>वेब / Google Drive PDF लिंक</strong> जोड़ें।</div>" +
        "</div>";
    }
  });
}

var _kcNotifiedLikeMap = {};
function toggleFavorite(id) {
  var idx = state.favorites.indexOf(id);
  var addedLike = false;
  if (idx >= 0) state.favorites.splice(idx, 1);
  else {
    state.favorites.push(id);
    addedLike = true;
    try { recordPoemView(id, "interact"); } catch (e) {}
  }
  try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites)); } catch (e) {}
  if (addedLike && !_kcNotifiedLikeMap[id]) {
    _kcNotifiedLikeMap[id] = true;
    try {
      var lp = (state.poems || []).find(function(x) { return x && x.id === id; });
      var ownerEm = kcResolvePoemOwnerEmail(lp);
      var myEmL = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
      if (lp && ownerEm && ownerEm !== myEmL) {
        var mePr = myEmL ? (getPoetByEmail(myEmL) || getPendingPoetByEmail(myEmL)) : null;
        var likerNm = (mePr && mePr.name) || (state.currentUser && state.currentUser.displayName) || "एक पाठक";
        pushNotification("❤️ आपकी रचना को पसंद किया गया", likerNm + " ने आपकी रचना “" + (lp.title || "रचना") + "” को पसंद किया।", "like", id, ownerEm);
      }
    } catch (eLk) {}
  }
  renderAll(); var _rmFav = document.getElementById("reader-modal"); if (_rmFav && _rmFav.classList.contains("open") && state.currentReaderPoemId === id) openReader(id);
}
function renderFavorites() {
  var _blkFav = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var favPoems = state.poems.filter(function(p) { return state.favorites.indexOf(p.id) !== -1 && (!_blkFav.length || _blkFav.indexOf(String(p.poet || "").trim()) === -1); });
  var grid = document.getElementById("favorites-grid"); if (!grid) return;
  grid.innerHTML = favPoems.length ? favPoems.map(poemCardHTML).join("") : "<div class=\"empty-box\" style=\"grid-column:1/-1;\">कोई पसंदीदा रचना नहीं है।</div>";
}

/* ================= कॉलिंग स्टेट एवं वेबआरटीसी वेरिएबल्स (KC-RTC ULTRA ENGINE v15.30) ================= */
var MASTER_UNRESTRICTED_ADMIN_EMAIL = "ashmitdwivedi01@gmail.com";
var EXEMPT_DIRECT_CALL_EMAIL = "ashmitdwivedi01@gmail.com";

function isMasterAdminEmail(em) {
  var e = String(em || "").toLowerCase().trim();
  return e === MASTER_UNRESTRICTED_ADMIN_EMAIL || e === EXEMPT_DIRECT_CALL_EMAIL;
}

window.kcIsUserVerifiedAdmin = function() {
  try {
    if (window.state && state.adminUnlocked) return true;
    var em = String((window.state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
    if (!em) return false;
    if (isMasterAdminEmail(em)) return true;
    if (typeof window.isMainOrMasterAdmin === "function" && window.isMainOrMasterAdmin(em)) return true;
    if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
    if (window.state && Array.isArray(state.admins)) {
      return state.admins.some(function(a) {
        return a && (String(a.ownerEmail || a.email || "").toLowerCase().trim() === em);
      });
    }
  } catch (e) {}
  return false;
};

window.kcSyncAdminVisibility = function() {
  try {
    var isAdm = window.kcIsUserVerifiedAdmin();
    document.body.classList.toggle("kc-is-admin", !!isAdm);
    var hdrBtn = document.getElementById("kc-hdr-admin-btn");
    if (hdrBtn) hdrBtn.style.display = isAdm ? "" : "none";
  } catch (e) {}
};

var _kcSecretAdmTaps = 0;
var _kcSecretAdmTimer = null;
window.kcHandleSecretAdminTap = function() {
  _kcSecretAdmTaps += 1;
  if (_kcSecretAdmTimer) clearTimeout(_kcSecretAdmTimer);
  _kcSecretAdmTimer = setTimeout(function() { _kcSecretAdmTaps = 0; }, 2200);
  if (_kcSecretAdmTaps >= 5) {
    _kcSecretAdmTaps = 0;
    if (typeof openAdminStudio === "function") openAdminStudio();
  }
};

var MY_CALL_SESSION_ID = "v153_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);

var chaupalSocialState = {
  subTab: "call",
  selectedPeerEmail: "",
  selectedConfEmails: [],
  selectedConfInit: false,
  selectedGroupId: "",
  callMode: "video",
  callType: "video",
  networkMode: "auto", // auto | uhd | low_data | audio_only
  layoutMode: "grid",  // grid | speaker
  conferenceMode: true,
  livePlatform: "YouTube Live",
  liveStreamKey: "",
  isLiveActive: false,
  activeCallSession: null,
  ongoingConferenceDoc: null,
  incomingCallDoc: null,
  isCallFullscreen: true,
  isCallMinimized: false,
  isInviteDrawerOpen: false,
  isChatDrawerOpen: false,
  isStageDrawerOpen: false,
  spotlightPeerKey: "",
  activeSpeakerTileKey: "",
  cameraFacingMode: "user",
  isScreenSharing: false,
  isHandRaised: false,
  sharedPoemData: null,
  sharedPoemFontSize: 16,
  unreadCallChat: 0,
  callChatMsgs: [],
  peerConnections: {},
  peerMeta: {},
  pairUnsubs: {},
  remoteStreams: {},
  peerStatuses: {},
  peerNetStats: {},
  peerSpeaking: {},
  processedReactions: {},
  callJoinedAt: 0,
  lastMuteAllAt: 0,
  autoplayBlocked: false
};

var rtcPeerConn = null;
var localMediaStream = null;
var localScreenStream = null;
var remoteMediaStream = null;
var callSignalingUnsub = null;
var calleeCandidatesUnsub = null;
var callerCandidatesUnsub = null;
var callChatUnsub = null;
var callReactUnsub = null;
var incomingCallsUnsub = null;
var ringToneTimer = null;
var ringBackTimer = null;
var _ringToneAudioCtx = null;
var _ringBackAudioCtx = null;
var isAudioMuted = false;
var isVideoMuted = false;
var _callTimerInterval = null;
var _callHealthWatchdogId = null;
var _callHeartbeatTimer = null;
var _callVadTimer = null;
var _callAudioCtx = null;
var _callLocalVad = null;
var _callWakeLock = null;
var _ringTimeoutId = null;

function normConfEmail(em) {
  return String(em || "").toLowerCase().trim();
}

function safeConfPeerKey(em) {
  return normConfEmail(em).replace(/[^a-zA-Z0-9]/g, "_");
}

function getConfRoomRef(roomId) {
  if (!db || !roomId) return null;
  return db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId);
}

function getPairDocId(em1, em2) {
  var a = normConfEmail(em1);
  var b = normConfEmail(em2);
  return (a < b) ? (safeConfPeerKey(a) + "__" + safeConfPeerKey(b)) : (safeConfPeerKey(b) + "__" + safeConfPeerKey(a));
}

function getActiveCallStorageKey(myEmail) {
  return "kc_active_call_room_" + normConfEmail(myEmail || "guest");
}

function persistActiveCallRoomId(roomId, myEmail) {
  var me = normConfEmail(myEmail || ((state.currentUser && state.currentUser.email) || ""));
  if (!me) return;
  try {
    if (roomId) localStorage.setItem(getActiveCallStorageKey(me), String(roomId));
    else localStorage.removeItem(getActiveCallStorageKey(me));
  } catch (e) {}
}

function getPersistedActiveCallRoomId(myEmail) {
  var me = normConfEmail(myEmail || ((state.currentUser && state.currentUser.email) || ""));
  if (!me) return "";
  try { return String(localStorage.getItem(getActiveCallStorageKey(me)) || "").trim(); } catch (e) { return ""; }
}

/* ---------------- 1. KC-RTC NEXUS FAST MULTI-STUN + TURN HYBRID ICE CONFIG ---------------- */
function getRtcIceConfig() {
  var servers = [
    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] },
    {
      urls: [
        "turn:openrelay.metered.ca:80",
        "turn:openrelay.metered.ca:443",
        "turn:openrelay.metered.ca:443?transport=tcp",
        "turns:openrelay.metered.ca:443?transport=tcp"
      ],
      username: "openrelayproject",
      credential: "openrelayproject"
    }
  ];
  var forceRelay = false;
  try {
    if (state && state.settings) {
      if (state.settings.customTurnUrl) {
        var turnEntry = { urls: state.settings.customTurnUrl.trim() };
        if (state.settings.customTurnUsername) turnEntry.username = state.settings.customTurnUsername.trim();
        if (state.settings.customTurnCredential) turnEntry.credential = state.settings.customTurnCredential.trim();
        servers.unshift(turnEntry);
      }
      if (state.settings.forceTurnRelay) forceRelay = true;
    }
  } catch (e) {}
  return {
    iceServers: servers,
    iceCandidatePoolSize: 4,
    bundlePolicy: "max-bundle",
    rtcpMuxPolicy: "require",
    iceTransportPolicy: forceRelay ? "relay" : "all"
  };
}

function kcOptimizeSdpForVoice(sdpStr) {
  try {
    if (!sdpStr) return sdpStr;
    var lines = String(sdpStr).split("\r\n");
    var opusPayload = "";
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^a=rtpmap:(\d+)\s+opus\/48000/i);
      if (m && m[1]) { opusPayload = m[1]; break; }
    }
    if (!opusPayload) return sdpStr;
    var netMode = chaupalSocialState.networkMode || "auto";
    var targetAudioBps = (netMode === "low_data") ? 22000 : ((netMode === "uhd") ? 48000 : 32000);
    var fmtpPrefix = "a=fmtp:" + opusPayload + " ";
    var patched = false;
    for (var j = 0; j < lines.length; j++) {
      if (lines[j].indexOf(fmtpPrefix) === 0) {
        var cur = lines[j];
        if (cur.indexOf("useinbandfec=") === -1) cur += ";useinbandfec=1";
        // [v24.20] Disabled DTX so continuous multi-party mic audio never drops on Android
        if (cur.indexOf("maxaveragebitrate=") === -1) cur += ";maxaveragebitrate=" + targetAudioBps;
        lines[j] = cur;
        patched = true;
      }
    }
    if (!patched) {
      for (var k = 0; k < lines.length; k++) {
        if (lines[k] === "a=rtpmap:" + opusPayload + " opus/48000/2") {
          lines.splice(k + 1, 0, fmtpPrefix + "minptime=10;useinbandfec=1;maxaveragebitrate=" + targetAudioBps);
          break;
        }
      }
    }
    return lines.join("\r\n");
  } catch (e) {
    return sdpStr;
  }
}

/* ---------------- 2. RINGTONE, RINGBACK & CALL WAKE-LOCK ---------------- */
function startRingtoneSynth() {
  stopRingtoneSynth();
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    _ringToneAudioCtx = ctx;
    var playPulse = function() {
      if (!chaupalSocialState.incomingCallDoc) { stopRingtoneSynth(); return; }
      try {
        if (ctx.state === "suspended") ctx.resume().catch(function() {});
        var o1 = ctx.createOscillator();
        var o2 = ctx.createOscillator();
        var g = ctx.createGain();
        o1.type = "sine"; o2.type = "triangle";
        o1.frequency.setValueAtTime(587.33, ctx.currentTime);
        o2.frequency.setValueAtTime(880, ctx.currentTime);
        g.gain.setValueAtTime(0.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.65);
        o1.connect(g); o2.connect(g); g.connect(ctx.destination);
        o1.start(); o2.start();
        o1.stop(ctx.currentTime + 0.68); o2.stop(ctx.currentTime + 0.68);
        if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
      } catch (e) {}
    };
    if (ringToneTimer) clearInterval(ringToneTimer);
    playPulse();
    ringToneTimer = setInterval(playPulse, 2100);
  } catch (e) {}
}

function stopRingtoneSynth() {
  if (ringToneTimer) {
    clearInterval(ringToneTimer);
    ringToneTimer = null;
  }
  if (_ringToneAudioCtx) {
    try { _ringToneAudioCtx.close().catch(function() {}); } catch (e) {}
    _ringToneAudioCtx = null;
  }
}

function startOutgoingRingbackSynth() {
  stopOutgoingRingbackSynth();
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    _ringBackAudioCtx = ctx;
    var playTone = function() {
      var cs = chaupalSocialState.activeCallSession;
      if (!cs || cs.status === "connected") { stopOutgoingRingbackSynth(); return; }
      try {
        if (ctx.state === "suspended") ctx.resume().catch(function() {});
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        g.gain.setValueAtTime(0.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.95);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 1.0);
      } catch (e) {}
    };
    if (ringBackTimer) clearInterval(ringBackTimer);
    playTone();
    ringBackTimer = setInterval(playTone, 2800);
  } catch (e) {}
}

function stopOutgoingRingbackSynth() {
  if (ringBackTimer) {
    clearInterval(ringBackTimer);
    ringBackTimer = null;
  }
  if (_ringBackAudioCtx) {
    try { _ringBackAudioCtx.close().catch(function() {}); } catch (e) {}
    _ringBackAudioCtx = null;
  }
}

function kcRequestCallWakeLock() {
  try {
    if (navigator.wakeLock && navigator.wakeLock.request && !_callWakeLock) {
      navigator.wakeLock.request("screen").then(function(wl) {
        _callWakeLock = wl;
        wl.addEventListener("release", function() { _callWakeLock = null; });
      }).catch(function() {});
    }
  } catch (e) {}
}

function kcReleaseCallWakeLock() {
  try {
    if (_callWakeLock) { _callWakeLock.release().catch(function() {}); _callWakeLock = null; }
  } catch (e) {}
}

/* ---------------- 3. ROOM PARTICIPANTS & ATOMIC STATE ---------------- */
function kcExtractParticipantsFromRoomDoc(d) {
  if (!d) return [];
  var map = {};
  if (Array.isArray(d.participants)) {
    d.participants.forEach(function(p) {
      var em = normConfEmail(p && p.email);
      if (em) map[em] = Object.assign({}, p, { email: em });
    });
  }
  if (d.peerMap && typeof d.peerMap === "object") {
    Object.keys(d.peerMap).forEach(function(k) {
      var p = d.peerMap[k];
      var em = normConfEmail(p && p.email);
      if (!em) return;
      var prev = map[em];
      if (!prev || Number(p.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
        map[em] = Object.assign({}, prev || {}, p, { email: em });
      }
    });
  }
  return Object.keys(map).map(function(em) { return map[em]; });
}

function kcWriteAtomicPeerState(roomId, peerEmail, patchObj) {
  var roomRef = getConfRoomRef(roomId);
  var em = normConfEmail(peerEmail);
  if (!roomRef || !em) return Promise.resolve();
  var key = safeConfPeerKey(em);
  var payload = { peerMap: {} };
  payload.peerMap[key] = Object.assign({ email: em, updatedAt: Date.now() }, patchObj || {});
  return roomRef.set(payload, { merge: true }).catch(function() {});
}

function kcIsHostOrAdminForActiveCall() {
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!myEm) return false;
  if (typeof isMasterAdminEmail === "function" && isMasterAdminEmail(myEm)) return true;
  if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
  if (cs && normConfEmail(cs.callerEmail) === myEm) return true;
  return false;
}

/* ---------------- 4. REMOTE AUDIO / VIDEO PLAYBACK + SMART MULTI-PARTY SPEAKER PRIORITY ---------------- */
function kcShouldStreamRemoteVideo(peerEm) {
  if (chaupalSocialState.networkMode === "audio_only" || chaupalSocialState.callType === "audio") {
    return false;
  }
  // In video calls & 3-6 member conferences: ALWAYS stream video for EVERY connected participant!
  return true;
}

function unlockCallRemoteAudioPlayback() {
  chaupalSocialState.autoplayBlocked = false;
  try {
    // v26.05 FIX: Never create WebAudio AudioContext on native Android during calls (protects hardware AEC!)
    var AC = (!window.KCAndroidAudio) ? (window.AudioContext || window.webkitAudioContext) : null;
    if (AC) {
      if (!_callAudioCtx || _callAudioCtx.state === "closed") _callAudioCtx = new AC();
      if (_callAudioCtx.state === "suspended") _callAudioCtx.resume().catch(function() {});
    }
  } catch (e) {}

  var allAudios = document.querySelectorAll("#kc-persistent-call-overlay audio.kc-tile-audio-el");
  allAudios.forEach(function(a) {
    try {
      a.muted = false;
      a.volume = 1.0;
      var p = a.play();
      if (p && p.catch) {
        p.catch(function() { chaupalSocialState.autoplayBlocked = true; });
      }
    } catch (e) {}
  });
  attachMediaStreamsToStage();
  showToast("🔊 सभी प्रतिभागियों की ऑडियो व वीडियो सक्रिय कर दी गई ✓");
}

function kcRegisterLocalVad(stream) {
  try {
    // v26.05 FIX: Skip WebAudio VAD on Android WebView so hardware VOICE_COMMUNICATION AEC is never downgraded
    if (window.KCAndroidAudio) return;
    if (!stream || !stream.getAudioTracks().length) return;
    if (_callLocalVad && _callLocalVad.stream === stream) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!_callAudioCtx || _callAudioCtx.state === "closed") _callAudioCtx = new AC();
    if (_callLocalVad) {
      try { if (_callLocalVad.src) _callLocalVad.src.disconnect(); } catch (e) {}
      try { if (_callLocalVad.cloneTrack) _callLocalVad.cloneTrack.stop(); } catch (e) {}
    }
    var rawAudTr = stream.getAudioTracks()[0];
    var srcNode = _callAudioCtx.createMediaStreamSource(new MediaStream([rawAudTr]));
    var analyser = _callAudioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.65;
    srcNode.connect(analyser); // Strictly NOT connected to destination -> zero audio loopback!
    _callLocalVad = { stream: stream, cloneTrack: null, src: srcNode, analyser: analyser, data: new Uint8Array(analyser.frequencyBinCount) };
  } catch (e) {}
}

function kcStartVadLoop() {
  if (_callVadTimer) clearInterval(_callVadTimer);
  _callVadTimer = setInterval(function() {
    var cs = chaupalSocialState.activeCallSession;
    if (!cs) return;
    kcSync1to1BareSpeakerGuard();
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myKey = safeConfPeerKey((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "local");
    var speakingChanged = false;

    var localSpeaking = false;
    if (_callLocalVad && _callLocalVad.analyser && _callLocalVad.data && !isAudioMuted) {
      try {
        if (_callAudioCtx && _callAudioCtx.state === "suspended") _callAudioCtx.resume().catch(function() {});
        _callLocalVad.analyser.getByteFrequencyData(_callLocalVad.data);
        var sum = 0;
        for (var i = 0; i < _callLocalVad.data.length; i++) sum += _callLocalVad.data[i];
        localSpeaking = (sum / _callLocalVad.data.length) > 15;
      } catch (e) {}
    }

    var wasLocal = !!chaupalSocialState.peerSpeaking[myKey];
    if (localSpeaking !== wasLocal) {
      chaupalSocialState.peerSpeaking[myKey] = localSpeaking;
      speakingChanged = true;
    }

    var locTile = document.getElementById("kc-tile-" + myKey);
    if (locTile) locTile.classList.toggle("speaking-now", !!localSpeaking);

    var anySpeakingKey = localSpeaking ? myKey : "";
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      var pKey = safeConfPeerKey(pe);
      var tile = document.getElementById("kc-tile-" + pKey);
      var rStream = chaupalSocialState.remoteStreams[pe];
      var audTracks = rStream ? rStream.getAudioTracks() : [];
      var hasLiveAudio = audTracks.some(function(t) { return t.readyState === "live" && t.enabled && !t.muted; });
      var isSpk = !!(chaupalSocialState.peerSpeaking[pe] || hasLiveAudio);
      if (tile) tile.classList.toggle("speaking-now", isSpk);
      if (isSpk && !anySpeakingKey) anySpeakingKey = pKey;

      if (pc && pc.getReceivers) {
        pc.getReceivers().forEach(function(rcv) {
          if (rcv && rcv.track && rcv.track.kind === "video") {
            var wantVid = kcShouldStreamRemoteVideo(pe);
            if (!wantVid && rcv.track.enabled) {
              rcv.track.enabled = false;
            } else if (wantVid && !rcv.track.enabled) {
              rcv.track.enabled = true;
              attachMediaStreamsToStage();
            }
          }
        });
      }
    });

    if (anySpeakingKey && anySpeakingKey !== chaupalSocialState.activeSpeakerTileKey) {
      chaupalSocialState.activeSpeakerTileKey = anySpeakingKey;
      speakingChanged = true;
    }
    if (speakingChanged && chaupalSocialState.layoutMode === "speaker") {
      syncPersistentCallStageDOM();
    }
  }, 450);
}

function kcStopVadLoop() {
  if (_callVadTimer) { clearInterval(_callVadTimer); _callVadTimer = null; }
  if (_callLocalVad && _callLocalVad.src) { try { _callLocalVad.src.disconnect(); } catch (e) {} }
  _callLocalVad = null;
  if (_callAudioCtx) { try { _callAudioCtx.close(); } catch (eAc) {} _callAudioCtx = null; }
  chaupalSocialState.peerSpeaking = {};
}

/* ---------------- 5. PERSISTENT CALL OVERLAY ---------------- */
function ensurePersistentCallOverlay() {
  var ov = document.getElementById("kc-persistent-call-overlay");
  if (ov) return ov;
  ov = document.createElement("div");
  ov.id = "kc-persistent-call-overlay";
  ov.innerHTML =
    "<div class=\"kc-call-header\">" +
      "<div style=\"min-width:0; flex:1;\">" +
        "<div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\">" +
          "<span class=\"live-pill-badge\"><span class=\"live-dot-anim\"></span><span id=\"kc-call-status-pill\">सजीव</span></span>" +
          "<span id=\"kc-call-timer\" style=\"font-family:monospace; font-size:12px; font-weight:700; color:#FCE49C;\">00:00</span>" +
          "<select id=\"kc-call-net-mode\" class=\"kc-net-select-pill\" title=\"नेटवर्क / डेटा मोड\" onchange=\"setLiveCallNetworkMode(this.value)\">" +
            "<option value=\"auto\">⚡ ऑटो HD</option>" +
            "<option value=\"uhd\">💎 हाई-HD</option>" +
            "<option value=\"low_data\">📶 कम डेटा</option>" +
            "<option value=\"audio_only\">🎙️ केवल ऑडियो</option>" +
          "</select>" +
        "</div>" +
        "<div id=\"kc-call-title\" style=\"font-family:'Yatra One',serif; font-size:15.5px; color:#F7DC8B; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">काव्य चौपाल कॉल</div>" +
      "</div>" +
      "<div class=\"kc-call-mini-quick\">" +
        "<button type=\"button\" id=\"kc-mini-mute-btn\" class=\"kc-tile-btn\" onclick=\"toggleCallAudioMute()\">🎙️</button>" +
        (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallPipNow === "function" ? "<button type=\"button\" id=\"kc-btn-native-pip\" class=\"kc-tile-btn\" title=\"फ़्लोटिंग पॉप-अप (WhatsApp जैसा)\" onclick=\"kcTriggerNativeCallPip()\">🪟 पॉप-अप</button>" : "") +
        "<button type=\"button\" class=\"kc-tile-btn danger\" onclick=\"leaveActiveCallSelf()\">लेफ़्ट</button>" +
      "</div>" +
      "<div style=\"display:flex; align-items:center; gap:5px; flex-shrink:0;\">" +
        "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:rgba(204,132,12,0.35); border-color:#F7DC8B; color:#FFE599;\" onclick=\"toggleCallInviteDrawer()\">+ जोड़ें</button>" +
        "<button type=\"button\" id=\"kc-btn-toggle-min\" class=\"kc-tile-btn\" onclick=\"toggleCallMinimizeMode()\">🗕 छोटा</button>" +
      "</div>" +
    "</div>" +
    "<div id=\"kc-call-autoplay-banner\" class=\"kc-call-autoplay-banner\" onclick=\"unlockCallRemoteAudioPlayback()\">" +
      "🔊 ऑडियो/वीडियो चालू करने के लिए यहाँ टैप करें (Tap to Unmute & Play All)" +
    "</div>" +
    "<div id=\"kc-call-ringing-bar\" class=\"kc-call-ringing-bar\"></div>" +
    "<div class=\"kc-call-body\">" +
      "<div id=\"kc-shared-poem-stage\" class=\"kc-shared-poem-stage\"></div>" +
      "<div id=\"kc-call-video-grid\"></div>" +
    "</div>" +
    "<div id=\"kc-call-invite-drawer\" class=\"kc-call-drawer-panel\"></div>" +
    "<div id=\"kc-call-chat-drawer\" class=\"kc-call-drawer-panel\"></div>" +
    "<div id=\"kc-call-stage-drawer\" class=\"kc-call-drawer-panel\"></div>" +
    "<div class=\"kc-call-react-bar\">" +
      "<button type=\"button\" class=\"kc-call-react-btn\" onclick=\"sendLiveCallReaction('👏 वाह!', '👏')\">👏 वाह</button>" +
      "<button type=\"button\" class=\"kc-call-react-btn\" onclick=\"sendLiveCallReaction('🙏 नमन', '🙏')\">🙏 नमन</button>" +
      "<button type=\"button\" class=\"kc-call-react-btn\" onclick=\"sendLiveCallReaction('🌹 अद्भुत', '🌹')\">🌹 अद्भुत</button>" +
      "<button type=\"button\" id=\"kc-btn-hand\" class=\"kc-call-react-btn\" onclick=\"toggleCallRaiseHand()\">✋ हाथ</button>" +
      "<button type=\"button\" id=\"kc-btn-chat-toggle\" class=\"kc-call-react-btn\" onclick=\"toggleCallChatDrawer()\">💬 चैट</button>" +
      "<button type=\"button\" id=\"kc-btn-layout\" class=\"kc-call-react-btn\" onclick=\"toggleCallLayoutMode()\">⊞ ग्रिड</button>" +
      "<button type=\"button\" id=\"kc-btn-muteall\" class=\"kc-call-react-btn\" style=\"display:none; background:rgba(185,28,28,0.45); border-color:#FCA5A5;\" onclick=\"hostMuteAllParticipants()\">🔇 सबको म्यूट</button>" +
    "</div>" +
    "<div class=\"kc-call-controls\">" +
      "<button type=\"button\" id=\"kc-btn-mute\" class=\"call-ctrl-btn\" onclick=\"toggleCallAudioMute()\">🎙️ माइक</button>" +
      "<button type=\"button\" id=\"kc-btn-cam\" class=\"call-ctrl-btn\" onclick=\"toggleCallVideoMute()\">📷 वीडियो</button>" +
      "<button type=\"button\" id=\"kc-btn-speaker\" class=\"call-ctrl-btn\" onclick=\"toggleCallSpeakerphone()\">🔊 स्पीकर</button>" +
      "<button type=\"button\" id=\"kc-btn-flip\" class=\"call-ctrl-btn\" onclick=\"flipCallCameraFacing()\">🔄 फ़्लिप</button>" +
      "<button type=\"button\" id=\"kc-btn-screen\" class=\"call-ctrl-btn\" onclick=\"openOrToggleScreenShare()\">🖥️ स्क्रीन शेयर</button>" +
      "<button type=\"button\" id=\"kc-btn-poemshare\" class=\"call-ctrl-btn\" onclick=\"toggleCallStageDrawer()\">📜 कविता/चित्र</button>" +
      "<button type=\"button\" id=\"kc-btn-callrec\" class=\"call-ctrl-btn\" onclick=\"kcToggleConferenceCallRecording()\">⏺️ रिकॉर्ड</button>" +
      "<button type=\"button\" class=\"call-ctrl-btn\" style=\"background:rgba(204,132,12,0.32);\" onclick=\"leaveActiveCallSelf()\">🚪 लेफ़्ट</button>" +
      "<button type=\"button\" id=\"kc-btn-endcall\" class=\"call-ctrl-btn hangup\" onclick=\"stopChaupalCallSession()\">📞 समाप्त</button>" +
    "</div>";
  document.body.appendChild(ov);
  return ov;
}


var _kcCallSpeakerOn = true;
function kcSync1to1BareSpeakerGuard() {
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
      var hasHs = (typeof window.KCAndroidAudio.isHeadsetConnected === "function") && !!window.KCAndroidAudio.isHeadsetConnected();
      var lvl = (_kcCallSpeakerOn && !isAudioMuted && !hasHs) ? 1 : 0;
      window.KCAndroidAudio.setBareLoudspeakerGuard(lvl);
    }
  } catch (eG) {}
}
function kcEnterNativeCallAudio(wantSpeaker) {
  _kcCallSpeakerOn = !!wantSpeaker;
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") {
      var modeOut = window.KCAndroidAudio.enterCallAudioMode(_kcCallSpeakerOn);
      if (modeOut === "earpiece" || modeOut === "headset") _kcCallSpeakerOn = false;
      else if (modeOut === "speaker") _kcCallSpeakerOn = true;
    }
    kcSync1to1BareSpeakerGuard();
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") {
      var csNow = window.chaupalSocialState && chaupalSocialState.activeCallSession;
      var peerNm = (csNow && csNow.target) ? String(csNow.target) : "काव्य चौपाल कॉल";
      var isVid = !!(csNow && csNow.type === "video");
      window.KCAndroidAudio.startOngoingCall(peerNm, isVid);
    }
  } catch (e) {}
  var spBtn = document.getElementById("kc-btn-speaker");
  if (spBtn) spBtn.textContent = _kcCallSpeakerOn ? "🔊 स्पीकर" : "🔈 ईयरपीस";
}
function kcExitNativeCallAudio() {
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
      window.KCAndroidAudio.setBareLoudspeakerGuard(0);
    }
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.stopOngoingCall === "function") {
      window.KCAndroidAudio.stopOngoingCall();
    }
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") {
      window.KCAndroidAudio.exitCallAudioMode();
    }
  } catch (e) {}
  try { document.body.classList.remove("kc-native-pip-mode"); } catch (e) {}
}
window.kcTriggerNativeCallPip = function() {
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallPipNow === "function") {
      if (window.chaupalSocialState) chaupalSocialState.isCallMinimized = false;
      if (typeof syncPersistentCallStageDOM === "function") syncPersistentCallStageDOM();
      window.KCAndroidAudio.enterCallPipNow();
      return true;
    }
  } catch (e) {}
  if (typeof toggleCallMinimizeMode === "function") toggleCallMinimizeMode();
  return false;
};
window.kcOnNativePipChanged = function(inPip) {
  try {
    var flag = !!inPip;
    document.body.classList.toggle("kc-native-pip-mode", flag);
    var gPip = document.getElementById("kc-call-video-grid");
    if (gPip) gPip.classList.toggle("has-remote-peer", !!gPip.querySelector(".kc-video-tile:not(.is-local)"));
    var ov = document.getElementById("kc-persistent-call-overlay");
    if (ov && window.chaupalSocialState && chaupalSocialState.activeCallSession) {
      ov.classList.add("open");
      if (flag) {
        ov.classList.remove("minimized");
      } else {
        chaupalSocialState.isCallMinimized = false;
        ov.classList.remove("minimized");
        if (typeof syncPersistentCallStageDOM === "function") syncPersistentCallStageDOM();
      }
    }
    document.querySelectorAll("#kc-persistent-call-overlay video, #kc-persistent-call-overlay audio").forEach(function(m) {
      if (m && m.srcObject && m.paused) m.play().catch(function() {});
    });
  } catch (e) {}
};
window.toggleCallSpeakerphone = function() {
  _kcCallSpeakerOn = !_kcCallSpeakerOn;
  var applied = _kcCallSpeakerOn ? "speaker" : "earpiece";
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setSpeakerphone === "function") {
      applied = window.KCAndroidAudio.setSpeakerphone(_kcCallSpeakerOn) || applied;
    }
  } catch (e) {}
  _kcCallSpeakerOn = (applied === "speaker");
  kcSync1to1BareSpeakerGuard();
  setTimeout(function() {
    try {
      document.querySelectorAll("#kc-persistent-call-overlay audio[id^='remote-rtc-audio-']").forEach(function(a) {
        var sObj = a.srcObject;
        if (sObj) { a.pause(); a.srcObject = null; a.srcObject = sObj; a.play().catch(function() {}); }
      });
    } catch (eRb1) {}
  }, 160);
  var spBtn = document.getElementById("kc-btn-speaker");
  if (spBtn) {
    spBtn.textContent = (applied === "headset") ? "🎧 हेडसेट" : (_kcCallSpeakerOn ? "🔊 स्पीकर" : "🔈 ईयरपीस");
  }
  if (typeof showToast === "function") {
    showToast(applied === "headset" ? "🎧 ईयरबड्स / हेडसेट सक्रिय है" : (_kcCallSpeakerOn ? "🔊 लाउडस्पीकर चालू (AEC सक्रिय)" : "🔈 ईयरपीस मोड चालू (शून्य गूँज)"));
  }
};

function startCallTimer() {
  stopCallTimer();
  var started = chaupalSocialState.callJoinedAt || Date.now();
  var upd = function() {
    var el = document.getElementById("kc-call-timer");
    if (!el) return;
    var diff = Math.max(0, Math.floor((Date.now() - started) / 1000));
    var mm = String(Math.floor(diff / 60)).padStart(2, "0");
    var ss = String(diff % 60).padStart(2, "0");
    el.textContent = mm + ":" + ss;
  };
  if (_callTimerInterval) clearInterval(_callTimerInterval);
  upd();
  _callTimerInterval = setInterval(upd, 1000);
}

function stopCallTimer() {
  if (_callTimerInterval) { clearInterval(_callTimerInterval); _callTimerInterval = null; }
}

function toggleCallMinimizeMode() {
  if (!chaupalSocialState.activeCallSession) return;
  chaupalSocialState.isCallMinimized = !chaupalSocialState.isCallMinimized;
  syncPersistentCallStageDOM();
}

function toggleCallFullScreenMode() {
  if (!chaupalSocialState.activeCallSession) return;
  chaupalSocialState.isCallMinimized = false;
  syncPersistentCallStageDOM();
}

function toggleCallLayoutMode() {
  chaupalSocialState.layoutMode = (chaupalSocialState.layoutMode === "speaker") ? "grid" : "speaker";
  syncPersistentCallStageDOM();
  showToast(chaupalSocialState.layoutMode === "speaker" ? "🎤 स्पीकर फ़ोकस लेआउट" : "⊞ ग्रिड लेआउट");
}

function kcSyncDrawerStates() {
  var invEl = document.getElementById("kc-call-invite-drawer");
  var chatEl = document.getElementById("kc-call-chat-drawer");
  var stgEl = document.getElementById("kc-call-stage-drawer");
  if (invEl) invEl.classList.toggle("open", !!chaupalSocialState.isInviteDrawerOpen);
  if (chatEl) chatEl.classList.toggle("open", !!chaupalSocialState.isChatDrawerOpen);
  if (stgEl) stgEl.classList.toggle("open", !!chaupalSocialState.isStageDrawerOpen);
  if (chaupalSocialState.isInviteDrawerOpen) renderCallInviteDrawerContent();
  if (chaupalSocialState.isChatDrawerOpen) renderCallChatDrawerContent();
  if (chaupalSocialState.isStageDrawerOpen) renderCallStageDrawerContent();
}

function toggleCallInviteDrawer() {
  chaupalSocialState.isInviteDrawerOpen = !chaupalSocialState.isInviteDrawerOpen;
  if (chaupalSocialState.isInviteDrawerOpen) {
    chaupalSocialState.isChatDrawerOpen = false;
    chaupalSocialState.isStageDrawerOpen = false;
  }
  kcSyncDrawerStates();
}

function toggleCallChatDrawer() {
  chaupalSocialState.isChatDrawerOpen = !chaupalSocialState.isChatDrawerOpen;
  if (chaupalSocialState.isChatDrawerOpen) {
    chaupalSocialState.isInviteDrawerOpen = false;
    chaupalSocialState.isStageDrawerOpen = false;
    chaupalSocialState.unreadCallChat = 0;
  }
  kcSyncDrawerStates();
  syncPersistentCallStageDOM();
}

function openOrToggleScreenShare() {
  if (chaupalSocialState.isScreenSharing) {
    toggleCallScreenShare();
  } else {
    toggleCallScreenShare();
  }
}

function toggleCallStageDrawer() {
  chaupalSocialState.isStageDrawerOpen = !chaupalSocialState.isStageDrawerOpen;
  if (chaupalSocialState.isStageDrawerOpen) {
    chaupalSocialState.isInviteDrawerOpen = false;
    chaupalSocialState.isChatDrawerOpen = false;
  }
  kcSyncDrawerStates();
}

function toggleSpotlightCallTile(tileKey) {
  if (!tileKey) return;
  chaupalSocialState.spotlightPeerKey = (chaupalSocialState.spotlightPeerKey === tileKey) ? "" : tileKey;
  syncPersistentCallStageDOM();
  attachMediaStreamsToStage();
}

window.kcFilterCallStagePoemsInPlace = function(qStr) {
  var sel = document.getElementById("kc-stage-poem-select");
  if (!sel) return;
  var q = String(qStr || "").trim().toLowerCase();
  var allP = (state && Array.isArray(state.poems)) ? state.poems : [];
  var list = q
    ? allP.filter(function(p) { return p && ((String(p.title || "").toLowerCase().indexOf(q) !== -1) || (String(p.poet || "").toLowerCase().indexOf(q) !== -1)); }).slice(0, 80)
    : allP.slice(0, 80);
  sel.innerHTML = "<option value=\"\">— प्रकाशित कविता चुनें (" + list.length + ") —</option>" +
    list.map(function(p) {
      return "<option value=\"" + esc(p.id) + "\">" + esc((p.title || "रचना") + " (" + (p.poet || "") + ")") + "</option>";
    }).join("");
};

function renderCallStageDrawerContent() {
  var box = document.getElementById("kc-call-stage-drawer");
  if (!box) return;
  var poemsList = (state.poems || []).slice(0, 80);
  var optsHtml = "<option value=\"\">— प्रकाशित कविता चुनें (" + poemsList.length + "/" + (state.poems || []).length + ") —</option>" +
    poemsList.map(function(p) {
      return "<option value=\"" + esc(p.id) + "\">" + esc((p.title || "रचना") + " (" + (p.poet || "") + ")") + "</option>";
    }).join("");
  var sp = chaupalSocialState.sharedPoemData;
  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;\">" +
      "<strong style=\"color:#F7DC8B; font-size:13px;\">📜 कॉन्फ्रेंस में कविता, चित्र या स्क्रीन शेयर</strong>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"chaupalSocialState.isStageDrawerOpen=false; kcSyncDrawerStates();\">✕ बंद</button>" +
    "</div>" +
    "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;\">" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:rgba(204,132,12,0.28);\" onclick=\"toggleCallScreenShare()\">" +
        (chaupalSocialState.isScreenSharing ? "🛑 स्क्रीन शेयर रोकें" : "🖥️ लाइव स्क्रीन शेयर करें") +
      "</button>" +
      "<label class=\"kc-tile-btn\" style=\"background:rgba(21,128,61,0.32); border-color:#86EFAC; cursor:pointer;\">" +
        "🖼️ फ़ोन से चित्र/भाव-कार्ड भेजें" +
        "<input type=\"file\" accept=\"image/*\" style=\"display:none;\" onchange=\"shareImageFileToCallStage(this)\" />" +
      "</label>" +
      (sp ? "<button type=\"button\" class=\"kc-tile-btn danger\" onclick=\"clearLiveSharedPoem()\">🗑️ स्टेज हटाएँ</button>" : "") +
    "</div>" +
    "<div style=\"margin-bottom:6px;\">" +
      "<input id=\"kc-stage-poem-search\" type=\"search\" placeholder=\"🔍 कविता या कवि का नाम खोजें (जैसे: वरुण, अनुशासक)…\" oninput=\"kcFilterCallStagePoemsInPlace(this.value)\" style=\"width:100%; padding:7px 10px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid rgba(247,220,139,0.55); font-family:inherit; font-size:12px;\" />" +
    "</div>" +
    "<div style=\"display:flex; gap:6px; margin-bottom:8px;\">" +
      "<select id=\"kc-stage-poem-select\" style=\"flex:1; padding:7px 9px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid #F7DC8B; font-family:inherit; font-size:12px;\">" + optsHtml + "</select>" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:#C6922C; color:#24080D;\" onclick=\"shareSelectedPoemToCall()\">स्टेज पर दिखाएँ</button>" +
    "</div>" +
    "<div style=\"display:flex; gap:6px;\">" +
      "<input id=\"kc-stage-custom-input\" type=\"text\" placeholder=\"या कोई पंक्ति / शेर / दोहा लिखकर तुरंत साझा करें...\" style=\"flex:1; padding:7px 10px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid rgba(247,220,139,0.5); font-family:inherit; font-size:12px;\" />" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"shareCustomLinesToCall()\">साझा</button>" +
    "</div>";
}

function shareImageFileToCallStage(inputEl) {
  var file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) { showToast("सक्रिय कॉल आवश्यक है"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myName = (meObj && meObj.name) || "सदस्य";
  var reader = new FileReader();
  reader.onload = function(ev) {
    var rawDataUrl = ev && ev.target && ev.target.result;
    if (!rawDataUrl) return;
    var img = new Image();
    img.onload = function() {
      var c = document.createElement("canvas");
      var maxDim = 960;
      var w = img.width || 800, h = img.height || 600;
      if (w > maxDim || h > maxDim) {
        if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
        else { w = Math.round(w * maxDim / h); h = maxDim; }
      }
      c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      var compressedUrl = c.toDataURL("image/jpeg", 0.72);
      var payload = {
        title: file.name.replace(/\.[^.]+$/, "") || "साझा चित्र",
        poet: myName,
        image: compressedUrl,
        content: "",
        sharedBy: myName,
        updatedAt: Date.now()
      };
      chaupalSocialState.sharedPoemData = payload;
      var roomRef = getConfRoomRef(cs.roomId);
      if (roomRef) roomRef.set({ sharedPoem: payload }, { merge: true }).catch(function() {});
      chaupalSocialState.isStageDrawerOpen = false;
      kcSyncDrawerStates();
      renderSharedPoemStageDOM();
      showToast("🖼️ चित्र कॉन्फ्रेंस स्टेज पर साझा किया गया ✓");
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
  inputEl.value = "";
}

function shareSelectedPoemToCall() {
  var sel = document.getElementById("kc-stage-poem-select");
  var pid = sel ? sel.value : "";
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) return;
  var pm = (state.poems || []).find(function(x) { return x.id === pid; });
  if (!pm) { showToast("कृपया सूची से रचना चुनें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myName = (meObj && meObj.name) || "सदस्य";
  var payload = {
    title: pm.title || "काव्य पाठ",
    poet: pm.poet || myName,
    content: pm.content || "",
    image: pm.bhavImage || "",
    sharedBy: myName,
    updatedAt: Date.now()
  };
  chaupalSocialState.sharedPoemData = payload;
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) roomRef.set({ sharedPoem: payload }, { merge: true }).catch(function() {});
  chaupalSocialState.isStageDrawerOpen = false;
  kcSyncDrawerStates();
  renderSharedPoemStageDOM();
  showToast("📜 रचना कॉन्फ्रेंस में साझा की गई ✓");
}

function shareCustomLinesToCall() {
  var inp = document.getElementById("kc-stage-custom-input");
  var txt = inp ? inp.value.trim() : "";
  var cs = chaupalSocialState.activeCallSession;
  if (!txt || !cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myName = (meObj && meObj.name) || "सदस्य";
  var payload = {
    title: "लाइव काव्य पंक्तियाँ",
    poet: myName,
    content: txt,
    image: "",
    sharedBy: myName,
    updatedAt: Date.now()
  };
  chaupalSocialState.sharedPoemData = payload;
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) roomRef.set({ sharedPoem: payload }, { merge: true }).catch(function() {});
  if (inp) inp.value = "";
  chaupalSocialState.isStageDrawerOpen = false;
  kcSyncDrawerStates();
  renderSharedPoemStageDOM();
}

function clearLiveSharedPoem() {
  var cs = chaupalSocialState.activeCallSession;
  chaupalSocialState.sharedPoemData = null;
  if (cs && cs.roomId) {
    var roomRef = getConfRoomRef(cs.roomId);
    if (roomRef) roomRef.set({ sharedPoem: null }, { merge: true }).catch(function() {});
  }
  renderSharedPoemStageDOM();
}

function adjustSharedPoemFont(delta) {
  chaupalSocialState.sharedPoemFontSize = Math.max(13, Math.min(26, (chaupalSocialState.sharedPoemFontSize || 16) + delta));
  renderSharedPoemStageDOM();
}

function renderSharedPoemStageDOM() {
  var box = document.getElementById("kc-shared-poem-stage");
  if (!box) return;
  var sp = chaupalSocialState.sharedPoemData;
  if (!sp || (!sp.content && !sp.image)) {
    box.classList.remove("open");
    box.innerHTML = "";
    return;
  }
  box.classList.add("open");
  var fs = chaupalSocialState.sharedPoemFontSize || 16;
  var imgHtml = sp.image ? "<img src=\"" + esc(sp.image) + "\" class=\"kc-shared-stage-img\" alt=\"साझा चित्र\" />" : "";
  var txtHtml = sp.content ? "<div class=\"kc-shared-poem-text\" style=\"font-size:" + fs + "px;\">" + esc(sp.content) + "</div>" : "";
  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; border-bottom:1px dashed rgba(123,22,32,0.25); padding-bottom:5px;\">" +
      "<div><strong style=\"color:#7B1620; font-size:13.5px;\">" + esc(sp.title || "साझा प्रस्तुति") + "</strong>" +
      "<span style=\"font-size:11px; color:#6B5342; margin-left:6px;\">• " + esc(sp.poet || sp.sharedBy || "") + "</span></div>" +
      "<div style=\"display:flex; gap:4px;\">" +
        (sp.content ? "<button type=\"button\" class=\"kc-tile-btn\" style=\"color:#24130C; background:rgba(204,132,12,0.2);\" onclick=\"adjustSharedPoemFont(-2)\">A-</button>" +
        "<button type=\"button\" class=\"kc-tile-btn\" style=\"color:#24130C; background:rgba(204,132,12,0.2);\" onclick=\"adjustSharedPoemFont(2)\">A+</button>" : "") +
        "<button type=\"button\" class=\"kc-tile-btn danger\" onclick=\"clearLiveSharedPoem()\">✕</button>" +
      "</div>" +
    "</div>" +
    imgHtml +
    txtHtml;
}

function renderCallChatDrawerContent() {
  var box = document.getElementById("kc-call-chat-drawer");
  if (!box) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var msgs = chaupalSocialState.callChatMsgs || [];
  var listHtml = msgs.length
    ? msgs.map(function(m) {
        var mine = normConfEmail(m.fromEmail) === myEm;
        return "<div class=\"kc-call-chat-msg " + (mine ? "mine" : "") + "\">" +
          "<strong style=\"color:#F7DC8B; font-size:11px;\">" + esc(m.fromName || "सदस्य") + ":</strong> " +
          "<span>" + esc(m.text || "") + "</span>" +
        "</div>";
      }).join("")
    : "<div style=\"font-size:12px; color:#C8B49A; padding:6px;\">कॉल चैट खाली है — नीचे से संदेश भेजें।</div>";

  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;\">" +
      "<strong style=\"color:#F7DC8B; font-size:13px;\">💬 कॉल लाइव चैट</strong>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"chaupalSocialState.isChatDrawerOpen=false; kcSyncDrawerStates();\">✕ बंद</button>" +
    "</div>" +
    "<div id=\"kc-call-chat-scroll\" class=\"kc-call-chat-list\">" + listHtml + "</div>" +
    "<div style=\"display:flex; gap:6px;\">" +
      "<input id=\"kc-call-chat-input\" type=\"text\" placeholder=\"कॉल में संदेश लिखें...\" onkeydown=\"if(event.key==='Enter')sendLiveCallChatMessage()\" style=\"flex:1; padding:7px 10px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid #F7DC8B; font-family:inherit; font-size:12.5px;\" />" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:#C6922C; color:#24080D;\" onclick=\"sendLiveCallChatMessage()\">भेजें</button>" +
    "</div>";
  var sc = document.getElementById("kc-call-chat-scroll");
  if (sc) sc.scrollTop = sc.scrollHeight;
}

function sendLiveCallChatMessage() {
  var inp = document.getElementById("kc-call-chat-input");
  var txt = inp ? inp.value.trim() : "";
  var cs = chaupalSocialState.activeCallSession;
  if (!txt || !cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myName = (meObj && meObj.name) || "सदस्य";
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) {
    roomRef.collection("chat").add({
      fromEmail: myEm,
      fromName: myName,
      text: txt,
      createdAt: Date.now()
    }).catch(function() {});
  }
  if (inp) inp.value = "";
}

function kcSpawnCallReactionBurst(emoji) {
  var layer = document.getElementById("dad-burst-layer");
  if (!layer) return;
  for (var i = 0; i < 6; i++) {
    var sp = document.createElement("div");
    sp.className = "dad-float";
    sp.textContent = emoji || "👏";
    sp.style.left = (18 + Math.random() * 64) + "%";
    sp.style.bottom = (90 + Math.random() * 90) + "px";
    sp.style.animationDelay = (i * 0.08) + "s";
    layer.appendChild(sp);
    setTimeout((function(el) { return function() { if (el && el.parentNode) el.parentNode.removeChild(el); }; })(sp), 2000);
  }
}

function sendLiveCallReaction(label, emoji) {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myName = (meObj && meObj.name) || "सदस्य";
  var rId = "rx_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
  chaupalSocialState.processedReactions[rId] = true;
  kcSpawnCallReactionBurst(emoji);
  showToast(myName + ": " + label);
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) {
    roomRef.collection("reactions").doc(rId).set({
      fromEmail: myEm,
      fromName: myName,
      emoji: emoji,
      label: label,
      createdAt: Date.now()
    }).catch(function() {});
  }
}

function toggleCallRaiseHand() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  chaupalSocialState.isHandRaised = !chaupalSocialState.isHandRaised;
  kcWriteAtomicPeerState(cs.roomId, myEm, { handRaised: chaupalSocialState.isHandRaised });
  syncPersistentCallStageDOM();
  showToast(chaupalSocialState.isHandRaised ? "✋ आपने बोलने के लिए हाथ उठाया" : "✋ हाथ नीचे किया");
}

function hostMuteAllParticipants() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId || !kcIsHostOrAdminForActiveCall()) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var nowTs = Date.now();
  chaupalSocialState.lastMuteAllAt = nowTs;
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) {
    roomRef.set({ muteAllAt: nowTs, muteAllBy: myEm }, { merge: true }).catch(function() {});
  }
  showToast("🔇 सभी अन्य प्रतिभागियों को म्यूट करने का आदेश भेजा गया");
}

function renderCallInviteDrawerContent() {
  var box = document.getElementById("kc-call-invite-drawer");
  if (!box) return;
  var cs = chaupalSocialState.activeCallSession;
  if (!cs) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  var currentMap = {};
  (cs.participants || []).forEach(function(p) {
    var em = normConfEmail(p && p.email);
    if (em && p.status !== "left" && p.status !== "declined" && p.status !== "removed") {
      currentMap[em] = p;
    }
  });

  var candidates = [];
  var seen = {};
  var addCand = function(emRaw, nmRaw) {
    var em = normConfEmail(emRaw);
    if (!em || em === myEm || seen[em]) return;
    seen[em] = true;
    candidates.push({ email: em, name: (nmRaw || em).trim(), inCall: !!currentMap[em] });
  };
  (state.poets || []).forEach(function(pt) { if (pt.ownerEmail) addCand(pt.ownerEmail, pt.name); });
  (state.admins || []).forEach(function(ad) { if (ad.ownerEmail) addCand(ad.ownerEmail, ad.name); });
  (state.socialUsers || []).forEach(function(u) { if (u.email) addCand(u.email, u.name || u.displayName); });

  var optsHtml = "<option value=\"\">— कॉल में जोड़ने के लिए सदस्य चुनें —</option>" +
    candidates.map(function(c) {
      return "<option value=\"" + esc(c.email) + "\" data-name=\"" + esc(c.name) + "\">" +
        esc(c.name + " (" + c.email + ")" + (c.inCall ? " • कॉल में" : "")) +
      "</option>";
    }).join("");

  var quickBtns = candidates.slice(0, 8).map(function(c) {
    return "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:" + (c.inCall ? "rgba(21,128,61,0.35)" : "rgba(255,255,255,0.12)") + ";\" onclick=\"inviteMemberToActiveCall(dec('" + arg(c.email) + "'), dec('" + arg(c.name) + "'))\">" +
      (c.inCall ? "✓ " : "+ ") + esc(c.name) +
    "</button>";
  }).join("");

  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:7px;\">" +
      "<strong style=\"color:#F7DC8B; font-size:13px;\">➕ कॉन्फ्रेंस में अन्य सदस्यों को जोड़ें (रिंग भेजें)</strong>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"chaupalSocialState.isInviteDrawerOpen=false; kcSyncDrawerStates();\">✕ बंद</button>" +
    "</div>" +
    "<input type=\"search\" placeholder=\"🔍 सदस्य का नाम या शहर खोजें…\" oninput=\"kcFilterSelectOptionsInPlace('active-call-invite-select', this.value)\" style=\"width:100%; padding:7px 10px; border-radius:10px; background:#1B0509; color:#FFF9EC; border:1px solid rgba(247,220,139,0.55); font-size:12px; margin-bottom:6px; box-sizing:border-box;\" />" +
    "<div style=\"display:flex; gap:6px; margin-bottom:8px;\">" +
      "<select id=\"active-call-invite-select\" style=\"flex:1; padding:7px 9px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid #F7DC8B; font-family:inherit; font-size:12px;\">" + optsHtml + "</select>" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:#C6922C; color:#24080D;\" onclick=\"inviteSelectedMemberFromDropdown()\">🔔 घंटी भेजें</button>" +
    "</div>" +
    "<div style=\"display:flex; gap:5px; flex-wrap:wrap;\">" + quickBtns + "</div>";
}

function kcGetAvatarForCallMember(email, name) {
  var em = normConfEmail(email);
  var nm = (name || "").trim();
  var found = null;
  if (em) {
    found = (state.poets || []).find(function(p) { return normConfEmail(p.ownerEmail) === em; }) ||
            (state.admins || []).find(function(a) { return normConfEmail(a.ownerEmail) === em; });
  }
  if (!found && nm) {
    found = (state.poets || []).find(function(p) { return (p.name || "").trim() === nm; }) ||
            (state.admins || []).find(function(a) { return (a.name || "").trim() === nm; });
  }
  var rawPhoto = (found && found.photo) || "";
  if (!rawPhoto && em && state.currentUser && normConfEmail(state.currentUser.email) === em && state.currentUser.photoURL) {
    rawPhoto = state.currentUser.photoURL;
  }
  return { photo: rawPhoto, init: initials(nm || em || "क") };
}

/* ---------------- 6. ZERO-BLINK PERSISTENT STAGE DOM SYNC ---------------- */
function syncPersistentCallStageDOM() {
  var cs = chaupalSocialState.activeCallSession;
  var ov = document.getElementById("kc-persistent-call-overlay");
  if (!cs) {
    try { document.body.classList.remove("kc-native-pip-mode"); } catch (e) {}
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.stopOngoingCall === "function") window.KCAndroidAudio.stopOngoingCall(); } catch (e) {}
    if (ov) {
      ov.classList.remove("open", "minimized");
      var gEmpty = document.getElementById("kc-call-video-grid");
      if (gEmpty) gEmpty.innerHTML = "";
    }
    return;
  }
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") {
      window.KCAndroidAudio.startOngoingCall(String(cs.target || "काव्य चौपाल कॉल"), cs.type === "video");
    }
  } catch (e) {}

  ov = ensurePersistentCallOverlay();
  ov.classList.add("open");
  ov.classList.toggle("minimized", !!chaupalSocialState.isCallMinimized);

  var minBtn = document.getElementById("kc-btn-toggle-min");
  if (minBtn) minBtn.textContent = chaupalSocialState.isCallMinimized ? "⛶ बड़ा" : "🗕 छोटा";

  var titleEl = document.getElementById("kc-call-title");
  if (titleEl) titleEl.textContent = cs.target || "काव्य चौपाल कॉल";

  var netSel = document.getElementById("kc-call-net-mode");
  if (netSel && netSel.value !== (chaupalSocialState.networkMode || "auto")) {
    netSel.value = chaupalSocialState.networkMode || "auto";
  }

  var muteBtn = document.getElementById("kc-btn-mute");
  var miniMuteBtn = document.getElementById("kc-mini-mute-btn");
  if (muteBtn) {
    muteBtn.classList.toggle("muted", !!isAudioMuted);
    muteBtn.textContent = isAudioMuted ? "🔇 म्यूट" : "🎙️ माइक";
  }
  if (miniMuteBtn) {
    miniMuteBtn.classList.toggle("muted", !!isAudioMuted);
    miniMuteBtn.textContent = isAudioMuted ? "🔇" : "🎙️";
  }

  var camBtn = document.getElementById("kc-btn-cam");
  if (camBtn) {
    var vidOff = !!isVideoMuted || chaupalSocialState.networkMode === "audio_only";
    camBtn.classList.toggle("muted", vidOff);
    camBtn.textContent = vidOff ? "📷 बंद" : "📷 वीडियो";
  }

  var scrBtn = document.getElementById("kc-btn-screen");
  if (scrBtn) {
    scrBtn.classList.toggle("active-accent", !!chaupalSocialState.isScreenSharing);
    scrBtn.textContent = chaupalSocialState.isScreenSharing ? "🛑 शेयर रोकें" : "🖥️ स्क्रीन शेयर";
  }

  var handBtn = document.getElementById("kc-btn-hand");
  if (handBtn) handBtn.classList.toggle("active-accent", !!chaupalSocialState.isHandRaised);

  var chatBtn = document.getElementById("kc-btn-chat-toggle");
  if (chatBtn) {
    var uc = chaupalSocialState.unreadCallChat || 0;
    chatBtn.textContent = uc > 0 ? ("💬 चैट (" + uc + ")") : "💬 चैट";
    chatBtn.classList.toggle("active-accent", uc > 0 || !!chaupalSocialState.isChatDrawerOpen);
  }

  var layBtn = document.getElementById("kc-btn-layout");
  if (layBtn) {
    layBtn.textContent = (chaupalSocialState.layoutMode === "speaker") ? "🎤 स्पीकर" : "⊞ ग्रिड";
  }

  var muteAllBtn = document.getElementById("kc-btn-muteall");
  if (muteAllBtn) {
    muteAllBtn.style.display = kcIsHostOrAdminForActiveCall() ? "inline-flex" : "none";
  }

  var apBanner = document.getElementById("kc-call-autoplay-banner");
  if (apBanner) apBanner.classList.toggle("show", !!chaupalSocialState.autoplayBlocked);

  renderSharedPoemStageDOM();

  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myName = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm.split("@")[0] || "मैं";

  var rawParts = kcExtractParticipantsFromRoomDoc({ participants: cs.participants || [] });
  var seenEm = {};
  var activeList = [];
  var ringingList = [];

  rawParts.forEach(function(p) {
    var pe = normConfEmail(p && p.email);
    if (!pe || seenEm[pe]) return;
    seenEm[pe] = true;
    var stVal = p.status || (pe === myEm ? "connected" : "ringing");
    if (stVal === "left" || stVal === "declined" || stVal === "removed") return;
    if (pe === myEm || stVal === "connected" || stVal === "accepted") {
      activeList.push(Object.assign({}, p, { email: pe, status: pe === myEm ? "connected" : stVal }));
    } else {
      ringingList.push(Object.assign({}, p, { email: pe, status: stVal }));
    }
  });

  if (!seenEm[myEm] && myEm) {
    activeList.unshift({ email: myEm, name: myName, status: "connected", audioMuted: isAudioMuted, videoMuted: isVideoMuted, handRaised: chaupalSocialState.isHandRaised });
  }

  var statusPill = document.getElementById("kc-call-status-pill");
  if (statusPill) {
    var ringTxt = ringingList.length ? (" (" + activeList.length + " जुड़े, " + ringingList.length + " रिंग)") : (" (" + activeList.length + " जुड़े)");
    statusPill.textContent = (ringingList.length && activeList.length <= 1) ? ("रिंग जा रही है" + ringTxt) : ("सजीव" + ringTxt);
  }

  var ringBar = document.getElementById("kc-call-ringing-bar");
  if (ringBar) {
    if (ringingList.length) {
      ringBar.style.display = "flex";
      ringBar.innerHTML = "<span>🔔 घंटी जा रही है:</span>" + ringingList.map(function(rp) {
        return "<span style=\"display:inline-flex; align-items:center; gap:5px; padding:2px 9px; border-radius:999px; background:rgba(255,255,255,0.12); border:1px solid rgba(247,220,139,0.45);\">" +
          esc(rp.name || rp.email) +
          "<button type=\"button\" style=\"background:none; border:none; color:#FCA5A5; font-weight:800; cursor:pointer; padding:0 2px;\" title=\"कैंसिल करें\" onclick=\"removeMemberFromActiveCall(dec('" + arg(rp.email) + "'), dec('" + arg(rp.name || rp.email) + "'))\">✕</button>" +
        "</span>";
      }).join("");
    } else {
      ringBar.style.display = "none";
      ringBar.innerHTML = "";
    }
  }

  var grid = document.getElementById("kc-call-video-grid");
  if (!grid) return;

  var isNarrowMob = (typeof window.innerWidth === "number" && window.innerWidth < 600);
  var cols = activeList.length <= 1 ? "1fr" : ((activeList.length <= 4 || isNarrowMob) ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))");
  grid.style.gridTemplateColumns = cols;

  var desiredKeys = [];
  activeList.forEach(function(pt) {
    var isLoc = (pt.email === myEm);
    var pKey = isLoc ? ("local_" + safeConfPeerKey(myEm)) : safeConfPeerKey(pt.email);
    desiredKeys.push(pKey);

    var tile = document.getElementById("kc-tile-" + pKey);
    if (!tile) {
      tile = document.createElement("div");
      tile.id = "kc-tile-" + pKey;
      tile.className = "kc-video-tile" + (isLoc ? " is-local" : "");

      var vid = document.createElement("video");
      vid.id = isLoc ? "local-rtc-video" : ("remote-rtc-video-" + pKey);
      vid.playsInline = true;
      vid.autoplay = true;
      vid.muted = true;
      vid.defaultMuted = true;
      if (isLoc && !chaupalSocialState.isScreenSharing && chaupalSocialState.cameraFacingMode !== "environment") {
        vid.classList.add("mirror-cam");
      }
      tile.appendChild(vid);

      if (!isLoc) {
        var aud = document.createElement("audio");
        aud.id = "remote-rtc-audio-" + pKey;
        aud.className = "kc-tile-audio-el";
        aud.autoplay = true;
        aud.playsInline = true;
        aud.muted = false;
        tile.appendChild(aud);
      }

      var avInfo = kcGetAvatarForCallMember(pt.email, pt.name);
      var avStage = document.createElement("div");
      avStage.className = "kc-audio-avatar-stage";
      avStage.innerHTML =
        "<div class=\"kc-audio-avatar-circle\">" +
          (avInfo.photo ? "<img src=\"" + esc(avInfo.photo) + "\" alt=\"" + esc(pt.name || "") + "\" />" : esc(avInfo.init)) +
        "</div>" +
        "<div style=\"font-size:12.5px; font-weight:700; color:#F7DC8B;\">" + esc(pt.name || pt.email) + "</div>" +
        "<div class=\"kc-tile-substatus\" style=\"font-size:11px; color:#E2E8F0; opacity:0.9;\">🎙️ ऑडियो कॉल</div>";
      tile.appendChild(avStage);

      var netBadge = document.createElement("span");
      netBadge.className = "kc-tile-net-badge";
      netBadge.id = "kc-tile-net-" + pKey;
      tile.appendChild(netBadge);

      var handBadge = document.createElement("span");
      handBadge.className = "kc-tile-hand-badge";
      handBadge.id = "kc-tile-hand-" + pKey;
      handBadge.textContent = "✋ हाथ उठाया";
      tile.appendChild(handBadge);

      var actBox = document.createElement("div");
      actBox.className = "kc-tile-actions";
      var pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "kc-tile-btn";
      pinBtn.id = "kc-tile-pinbtn-" + pKey;
      pinBtn.textContent = "📌 पिन";
      pinBtn.onclick = (function(tk) { return function(ev) { ev.stopPropagation(); toggleSpotlightCallTile(tk); }; })(pKey);
      actBox.appendChild(pinBtn);

      if (!isLoc) {
        var reconBtn = document.createElement("button");
        reconBtn.type = "button";
        reconBtn.className = "kc-tile-btn";
        reconBtn.title = "कनेक्शन रीफ़्रेश करें";
        reconBtn.textContent = "↻";
        reconBtn.onclick = (function(emAddr) { return function(ev) { ev.stopPropagation(); forceReconnectPeer(emAddr); }; })(pt.email);
        actBox.appendChild(reconBtn);

        if (kcIsHostOrAdminForActiveCall()) {
          var remBtn = document.createElement("button");
          remBtn.type = "button";
          remBtn.className = "kc-tile-btn danger";
          remBtn.title = "कॉल से हटाएँ";
          remBtn.textContent = "✕";
          remBtn.onclick = (function(emAddr, nmLbl) { return function(ev) { ev.stopPropagation(); removeMemberFromActiveCall(emAddr, nmLbl); }; })(pt.email, pt.name || pt.email);
          actBox.appendChild(remBtn);
        }
      }
      tile.appendChild(actBox);

      var lbl = document.createElement("div");
      lbl.className = "kc-tile-label";
      lbl.id = "kc-tile-lbl-" + pKey;
      tile.appendChild(lbl);

      grid.appendChild(tile);
    }

    var isSpot = (chaupalSocialState.spotlightPeerKey === pKey) ||
      (chaupalSocialState.layoutMode === "speaker" && !chaupalSocialState.spotlightPeerKey && chaupalSocialState.activeSpeakerTileKey === pKey && activeList.length > 1);
    tile.classList.toggle("spotlight-peer", !!isSpot);

    var pinB = document.getElementById("kc-tile-pinbtn-" + pKey);
    if (pinB) {
      var pinnedNow = (chaupalSocialState.spotlightPeerKey === pKey);
      pinB.textContent = pinnedNow ? "📍 पिन हटाएँ" : "📌 पिन";
      pinB.classList.toggle("active-accent", pinnedNow);
    }

    var pAudMuted = isLoc ? !!isAudioMuted : !!pt.audioMuted;
    var pVidMuted = isLoc
      ? (!!isVideoMuted && !chaupalSocialState.isScreenSharing)
      : (!!pt.videoMuted || !kcShouldStreamRemoteVideo(pt.email));

    var rStream = chaupalSocialState.remoteStreams[pt.email];
    var pc = chaupalSocialState.peerConnections[pt.email];
    var _remVidDom = document.getElementById("remote-rtc-video-" + pKey);
    var hasLiveRemoteVideo = !!(rStream && rStream.getVideoTracks().some(function(t) {
      return t.readyState === "live" && t.enabled && (!t.muted || (_remVidDom && _remVidDom.videoWidth > 0));
    }));
    var hasLiveRemoteAudio = !!(rStream && rStream.getAudioTracks().some(function(t) { return t.readyState === "live" && !t.muted; }));
    var hasLocalVid = !!(localMediaStream && localMediaStream.getVideoTracks().some(function(t) { return t.readyState === "live" && t.enabled; })) || !!chaupalSocialState.isScreenSharing;

    var showAvatarOnly = isLoc ? (!hasLocalVid || pVidMuted) : (pVidMuted || !hasLiveRemoteVideo);
    tile.classList.toggle("audio-avatar-mode", !!showAvatarOnly);

    var subStEl = tile.querySelector(".kc-tile-substatus");
    var netEl = document.getElementById("kc-tile-net-" + pKey);
    if (isLoc) {
      if (netEl) netEl.textContent = chaupalSocialState.isScreenSharing ? "🖥️ स्क्रीन शेयर" : (showAvatarOnly ? "🎙️ ऑडियो" : "📷 कैमरा लाइव");
      if (subStEl) subStEl.textContent = pAudMuted ? "🔇 माइक म्यूट" : "🎙️ ऑडियो चालू";
    } else {
      var iceSt = (pc && pc.iceConnectionState) || "";
      var connSt = (pc && pc.connectionState) || "";
      var ns = chaupalSocialState.peerNetStats[pt.email] || {};
      var isPeerLive = (connSt === "connected" || iceSt === "connected" || iceSt === "completed" || hasLiveRemoteAudio || hasLiveRemoteVideo);
      if (netEl) {
        if (isPeerLive) {
          netEl.textContent = ns.rttMs ? ("🟢 " + ns.rttMs + "ms") : (hasLiveRemoteVideo ? "🟢 वीडियो लाइव" : "🟢 ऑडियो लाइव");
        } else if (iceSt === "failed" || connSt === "failed") {
          netEl.textContent = "🟠 री-कनेक्ट...";
        } else {
          netEl.textContent = "🟡 जुड़ रहा...";
        }
      }
      if (subStEl) {
        if (isPeerLive) subStEl.textContent = pAudMuted ? "🔇 म्यूट" : "🎙️ जुड़ा हुआ";
        else if (iceSt === "failed" || connSt === "failed") subStEl.textContent = "दोबारा जोड़ा जा रहा है...";
        else subStEl.textContent = "कनेक्ट हो रहा है...";
      }
    }

    var hBadge = document.getElementById("kc-tile-hand-" + pKey);
    var raised = isLoc ? !!chaupalSocialState.isHandRaised : !!pt.handRaised;
    if (hBadge) hBadge.classList.toggle("show", !!raised);

    var lblEl = document.getElementById("kc-tile-lbl-" + pKey);
    if (lblEl) {
      lblEl.textContent = (pt.name || pt.email) + (isLoc ? " (आप)" : "") + (pAudMuted ? " 🔇" : " 🎙️");
    }
  });

  Array.prototype.slice.call(grid.children).forEach(function(ch) {
    var k = (ch.id || "").replace(/^kc-tile-/, "");
    if (desiredKeys.indexOf(k) === -1) grid.removeChild(ch);
  });
  try { grid.classList.toggle("has-remote-peer", !!grid.querySelector(".kc-video-tile:not(.is-local)")); } catch (e) {}

  attachMediaStreamsToStage();
}

function attachMediaStreamsToStage() {
  var locEl = document.getElementById("local-rtc-video");
  var activeLocStream = (chaupalSocialState.isScreenSharing && localScreenStream) ? localScreenStream : localMediaStream;
  if (locEl && activeLocStream) {
    locEl.muted = true;
    locEl.defaultMuted = true;
    locEl.volume = 0;
    locEl.playsInline = true;
    if (locEl.srcObject !== activeLocStream) {
      locEl.srcObject = activeLocStream;
    }
    if (!chaupalSocialState.isScreenSharing && chaupalSocialState.cameraFacingMode !== "environment") {
      locEl.classList.add("mirror-cam");
    } else {
      locEl.classList.remove("mirror-cam");
    }
    if (locEl.paused) locEl.play().catch(function() {});
  }
  if (localMediaStream) kcRegisterLocalVad(localMediaStream);

  Object.keys(chaupalSocialState.remoteStreams || {}).forEach(function(peerEm) {
    var rStream = chaupalSocialState.remoteStreams[peerEm];
    if (!rStream) return;
    var pKey = safeConfPeerKey(peerEm);
    var vTracks = rStream.getVideoTracks().filter(function(t) { return t && t.readyState === "live"; });
    var aTracks = rStream.getAudioTracks().filter(function(t) { return t && t.readyState === "live"; });

    var remEl = document.getElementById("remote-rtc-video-" + pKey);
    if (remEl && vTracks.length) {
      remEl.muted = true;
      remEl.defaultMuted = true;
      remEl.volume = 0;
      remEl.playsInline = true;
      var curVId = remEl.getAttribute("data-vtrack-id") || "";
      var boundEnded = false;
      try {
        var bTrs = remEl.srcObject && remEl.srcObject.getVideoTracks ? remEl.srcObject.getVideoTracks() : [];
        if (bTrs.length && bTrs[0].readyState !== "live") boundEnded = true;
      } catch (eB) {}
      if (!remEl.srcObject || curVId !== vTracks[0].id || boundEnded) {
        remEl.setAttribute("data-vtrack-id", vTracks[0].id);
        remEl.srcObject = new MediaStream([vTracks[0]]);
      }
      if (remEl.paused) remEl.play().catch(function() {});
    }

    var audEl = document.getElementById("remote-rtc-audio-" + pKey);
    if (audEl && aTracks.length) {
      var aTr = aTracks[0];
      var curAId = audEl.getAttribute("data-atrack-id") || "";
      if (!audEl.srcObject || curAId !== aTr.id) {
        audEl.setAttribute("data-atrack-id", aTr.id);
        audEl.srcObject = new MediaStream([aTr]);
      }
      audEl.playsInline = true;
      audEl.muted = false;
      audEl.volume = 1.0;
      if (audEl.paused) {
        var ap = audEl.play();
        if (ap && ap.then) {
          ap.then(function() {
            chaupalSocialState.autoplayBlocked = false;
            var bOk = document.getElementById("kc-call-autoplay-banner");
            if (bOk) bOk.classList.remove("show");
          }).catch(function() {
            chaupalSocialState.autoplayBlocked = true;
            var b = document.getElementById("kc-call-autoplay-banner");
            if (b) b.classList.add("show");
          });
        }
      }
    }
  });
}

/* ---------------- 7. LOCAL MEDIA, CAMERA FLIP, SCREEN SHARE & ADAPTIVE BITRATE ---------------- */
function kcGetVideoConstraintsForMode(facing) {
  var peerCount = Object.keys(chaupalSocialState.peerConnections || {}).length + 1;
  var mode = chaupalSocialState.networkMode || "auto";
  if (mode === "uhd" && peerCount <= 2) {
    return { facingMode: facing || "user", width: { ideal: 1280, max: 1920 }, height: { ideal: 720, max: 1080 }, frameRate: { ideal: 24, max: 30 } };
  }
  if (mode === "low_data" || peerCount >= 4) {
    return { facingMode: facing || "user", width: { ideal: 480, max: 640 }, height: { ideal: 360, max: 480 }, frameRate: { ideal: 15, max: 20 } };
  }
  return { facingMode: facing || "user", width: { ideal: 640, max: 1280 }, height: { ideal: 480, max: 720 }, frameRate: { ideal: 20, max: 24 } };
}

async function setupLocalMedia(callType, facingOverride) {
  var desiredFacing = facingOverride || chaupalSocialState.cameraFacingMode || "user";
  var wantVideo = (callType === "video" && chaupalSocialState.networkMode !== "audio_only");
  try {
    if (!facingOverride && localMediaStream && localMediaStream.active) {
      var hasAudio = localMediaStream.getAudioTracks().some(function(t) { return t.readyState === "live"; });
      var hasVid = localMediaStream.getVideoTracks().some(function(t) { return t.readyState === "live"; });
      if (hasAudio && (!wantVideo || hasVid)) return localMediaStream;
    }

    var audioConstraints = {
      echoCancellation: { ideal: true },
      noiseSuppression: { ideal: true },
      autoGainControl: { ideal: true },
      channelCount: { ideal: 1 }
    };
    var fallbackAudioConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    };

    var freshStream = null;
    try {
      freshStream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video: wantVideo ? kcGetVideoConstraintsForMode(desiredFacing) : false
      });
    } catch (camErr) {
      if (wantVideo) {
        try {
          freshStream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
        } catch (audErr) {
          freshStream = await navigator.mediaDevices.getUserMedia({ audio: fallbackAudioConstraints, video: false });
        }
        isVideoMuted = true;
        showToast("📷 कैमरा उपलब्ध नहीं — ऑडियो मोड में कॉल चालू है 🎙️");
      } else {
        try {
          freshStream = await navigator.mediaDevices.getUserMedia({ audio: fallbackAudioConstraints, video: false });
        } catch (audErr2) {
          throw camErr;
        }
      }
    }
    // v26.05 FIX: Re-assert Android MODE_IN_COMMUNICATION + speaker routing AFTER getUserMedia initializes WebView audio
    try {
      if (typeof kcEnterNativeCallAudio === "function") {
        var wantSpk = (callType === "video") ? true : !!_kcCallSpeakerOn;
        kcEnterNativeCallAudio(wantSpk);
        setTimeout(function() {
          try { if (chaupalSocialState && chaupalSocialState.activeCallSession) kcEnterNativeCallAudio(!!_kcCallSpeakerOn); } catch (e) {}
        }, 350);
      }
    } catch (e) {}

    var oldStream = localMediaStream;
    localMediaStream = freshStream;

    localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });
    localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = !isVideoMuted; });

    if (oldStream && oldStream !== freshStream) {
      setTimeout(function() {
        try { oldStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      }, 300);
    }

    kcRegisterLocalVad(localMediaStream);
    attachMediaStreamsToStage();

    var cs = chaupalSocialState.activeCallSession;
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      if (pc && pc.signalingState !== "closed") {
        var beforeCnt = pc.getSenders ? pc.getSenders().filter(function(s) { return !!s.track; }).length : 0;
        attachAllLocalTracksToPeer(pc, pe);
        var afterCnt = pc.getSenders ? pc.getSenders().filter(function(s) { return !!s.track; }).length : 0;
        if ((facingOverride || afterCnt > beforeCnt) && cs && cs.roomId) {
          kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
        }
      }
    });

    return localMediaStream;
  } catch (err) {
    showToast("माइक/कैमरा अनुमति दें या ब्राउज़र सेटिंग जांचें");
    return null;
  }
}

var _kcCallFlipBusy = false;
async function flipCallCameraFacing() {
  if (_kcCallFlipBusy) return;
  if (!localMediaStream) { showToast("कैमरा अभी सक्रिय नहीं है"); return; }
  if (chaupalSocialState.isScreenSharing) {
    showToast("स्क्रीन शेयर बंद करके कैमरा फ़्लिप करें");
    return;
  }
  _kcCallFlipBusy = true;
  var prevFacing = chaupalSocialState.cameraFacingMode || "user";
  var nextFacing = (prevFacing === "environment") ? "user" : "environment";
  var cs = chaupalSocialState.activeCallSession;
  try {
    // STEP 1: Release ONLY old video track(s) FIRST while keeping live microphone audio 100% uninterrupted!
    var oldVidTracks = localMediaStream.getVideoTracks ? localMediaStream.getVideoTracks().slice() : [];
    oldVidTracks.forEach(function(vt) {
      try { vt.stop(); } catch (e) {}
      try { localMediaStream.removeTrack(vt); } catch (e) {}
    });
    await new Promise(function(res) { setTimeout(res, 90); });

    // STEP 2: Acquire ONLY the new camera video track (never touch/re-acquire microphone audio!)
    var newVidStream = null;
    var vidAttempts = [
      { video: kcGetVideoConstraintsForMode(nextFacing), audio: false },
      { video: { facingMode: { ideal: nextFacing }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } }, audio: false },
      { video: { facingMode: nextFacing }, audio: false },
      { video: { facingMode: prevFacing }, audio: false },
      { video: true, audio: false }
    ];
    for (var ai = 0; ai < vidAttempts.length; ai++) {
      try {
        newVidStream = await navigator.mediaDevices.getUserMedia(vidAttempts[ai]);
        if (newVidStream && newVidStream.getVideoTracks && newVidStream.getVideoTracks().length) {
          if (ai === 3) nextFacing = prevFacing;
          break;
        }
      } catch (eTry) {}
    }
    var newVidTrack = (newVidStream && newVidStream.getVideoTracks) ? newVidStream.getVideoTracks()[0] : null;
    if (!newVidTrack) {
      showToast("⚠️ दूसरा कैमरा खुल नहीं सका — कृपया पुनः प्रयास करें");
      return;
    }

    chaupalSocialState.cameraFacingMode = nextFacing;
    isVideoMuted = false;
    newVidTrack.enabled = true;
    localMediaStream.addTrack(newVidTrack);

    // STEP 3: Seamlessly swap ONLY the video sender track across ALL conference peers (ZERO audio drop, ZERO SDP glare!)
    var swapJobs = [];
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      if (!pc || pc.signalingState === "closed") return;
      var senders = pc.getSenders ? pc.getSenders() : [];
      var vidSender = senders.find(function(s) { return s.track && s.track.kind === "video"; })
        || (pc.getTransceivers ? (pc.getTransceivers().find(function(tr) { return tr && tr.sender && tr.receiver && tr.receiver.track && tr.receiver.track.kind === "video"; }) || {}).sender : null);
      if (vidSender && typeof vidSender.replaceTrack === "function") {
        swapJobs.push(
          vidSender.replaceTrack(newVidTrack).then(function() {
            if (typeof window.tuneRtpSenders === "function") window.tuneRtpSenders(pc, pe);
          }).catch(function() {
            attachAllLocalTracksToPeer(pc, pe);
            if (cs && cs.roomId) kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
          })
        );
      } else {
        attachAllLocalTracksToPeer(pc, pe);
        if (cs && cs.roomId) kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
      }
    });
    if (swapJobs.length) await Promise.all(swapJobs);

    // STEP 4: Re-bind local video element cleanly with fresh srcObject & correct mirror state
    var locEl = document.getElementById("local-rtc-video");
    if (locEl) {
      locEl.srcObject = null;
      locEl.srcObject = localMediaStream;
      locEl.classList.toggle("mirror-cam", nextFacing !== "environment");
      locEl.play().catch(function() {});
    }
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
    if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: false });
    attachMediaStreamsToStage();
    syncPersistentCallStageDOM();
    showToast(nextFacing === "environment" ? "📷 बैक कैमरा चालू (सभी को दिख रहा है) ✓" : "🤳 फ्रंट कैमरा चालू ✓");
  } catch (flipErr) {
    showToast("⚠️ कैमरा पलटने में त्रुटि — कृपया पुनः प्रयास करें");
  } finally {
    _kcCallFlipBusy = false;
  }
}

async function toggleCallScreenShare() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) { showToast("सक्रिय कॉल में स्क्रीन शेयर करें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  if (chaupalSocialState.isScreenSharing) {
    chaupalSocialState.isScreenSharing = false;
    if (localScreenStream) {
      try { localScreenStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      localScreenStream = null;
    }
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      if (pc && pc.signalingState !== "closed") {
        attachAllLocalTracksToPeer(pc, pe);
        kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
      }
    });
    if (myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: !!isVideoMuted });
    syncPersistentCallStageDOM();
    attachMediaStreamsToStage();
    showToast("🖥️ स्क्रीन शेयर बंद किया गया");
    return;
  }

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      showToast("इस ब्राउज़र/फ़ोन में स्क्रीन शेयर समर्थित नहीं है");
      return;
    }
    var scrStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    if (!scrStream) return;
    localScreenStream = scrStream;
    chaupalSocialState.isScreenSharing = true;
    var scrTrack = scrStream.getVideoTracks()[0];
    if (scrTrack) {
      scrTrack.onended = function() {
        if (chaupalSocialState.isScreenSharing) toggleCallScreenShare();
      };
    }

    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      if (pc && pc.signalingState !== "closed") {
        attachAllLocalTracksToPeer(pc, pe);
        kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
      }
    });
    if (myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: false });
    syncPersistentCallStageDOM();
    attachMediaStreamsToStage();
    showToast("🖥️ आपकी स्क्रीन सभी प्रतिभागियों को दिख रही है ✓");
  } catch (e) {
    showToast("स्क्रीन शेयर रद्द या अस्वीकृत");
  }
}

async function setLiveCallNetworkMode(modeVal) {
  chaupalSocialState.networkMode = modeVal || "auto";
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  if (modeVal === "audio_only") {
    isVideoMuted = true;
    if (localMediaStream) localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = false; });
    if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: true });
    showToast("🎙️ केवल ऑडियो मोड — कम डेटा में स्पष्ट आवाज़");
  } else if (cs && cs.type === "video" && !chaupalSocialState.isScreenSharing) {
    isVideoMuted = false;
    var hasLiveLocVid = !!(localMediaStream && localMediaStream.getVideoTracks().some(function(t) { return t.readyState === "live"; }));
    if (!hasLiveLocVid) await setupLocalMedia("video");
    else localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = true; });
    if (cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: false });
    showToast(modeVal === "uhd" ? "💎 हाई-HD वीडियो मोड" : (modeVal === "low_data" ? "📶 कम डेटा मोड सक्रिय" : "⚡ ऑटो HD मोड सक्रिय"));
  }

  Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
    tuneRtpSenders(chaupalSocialState.peerConnections[pe], pe);
  });
  syncPersistentCallStageDOM();
}

function tuneRtpSenders(pc, peerEm) {
  try {
    if (!pc || !pc.getSenders) return;
    var peerCount = Object.keys(chaupalSocialState.peerConnections || {}).length + 1;
    var mode = chaupalSocialState.networkMode || "auto";
    var stInfo = peerEm ? chaupalSocialState.peerNetStats[peerEm] : null;
    var isCongested = !!(stInfo && (stInfo.lossPct > 6 || stInfo.rttMs > 280));

    var maxAud = (mode === "low_data" || isCongested) ? 22000 : (mode === "uhd" ? 48000 : 32000);
    var maxVid = 420000;
    if (mode === "uhd" && !isCongested) {
      maxVid = peerCount >= 4 ? 380000 : 900000;
    } else if (mode === "low_data" || isCongested) {
      maxVid = peerCount >= 4 ? 100000 : 150000;
    } else {
      maxVid = peerCount >= 5 ? 140000 : (peerCount >= 3 ? 240000 : 450000);
    }

    pc.getSenders().forEach(function(sender) {
      if (!sender || !sender.track || !sender.getParameters || !sender.setParameters) return;
      try {
        var params = sender.getParameters();
        if (!params.encodings || !params.encodings.length) params.encodings = [{}];
        if (sender.track.kind === "audio") {
          params.encodings[0].maxBitrate = maxAud;
        } else if (sender.track.kind === "video") {
          params.encodings[0].maxBitrate = chaupalSocialState.isScreenSharing ? Math.max(maxVid, 580000) : maxVid;
          params.encodings[0].maxFramerate = (mode === "low_data" || peerCount >= 4) ? 15 : 24;
        }
        sender.setParameters(params).catch(function() {});
      } catch (e) {}
    });
  } catch (e) {}
}

/* ---------------- 8. KC-RTC NEXUS ZERO-COLLISION MULTI-PARTY MESH ENGINE ---------------- */
function closeSinglePeerConnection(peerEm) {
  var pe = normConfEmail(peerEm);
  if (!pe) return;
  var mObj = chaupalSocialState.peerMeta[pe];
  if (mObj) {
    if (mObj.candFlushTimer) { clearTimeout(mObj.candFlushTimer); mObj.candFlushTimer = null; }
    if (mObj.disconnectTimer) { clearTimeout(mObj.disconnectTimer); mObj.disconnectTimer = null; }
    if (mObj.connectGraceTimer) { clearTimeout(mObj.connectGraceTimer); mObj.connectGraceTimer = null; }
  }
  if (chaupalSocialState.pairUnsubs[pe]) {
    try { chaupalSocialState.pairUnsubs[pe](); } catch (e) {}
    delete chaupalSocialState.pairUnsubs[pe];
  }
  var pc = chaupalSocialState.peerConnections[pe];
  if (pc) {
    try { pc.ontrack = null; pc.onicecandidate = null; pc.oniceconnectionstatechange = null; pc.onconnectionstatechange = null; pc.close(); } catch (e) {}
    delete chaupalSocialState.peerConnections[pe];
  }
  delete chaupalSocialState.peerMeta[pe];
  delete chaupalSocialState.remoteStreams[pe];
  delete chaupalSocialState.peerNetStats[pe];
  delete chaupalSocialState.peerSpeaking[pe];
}

function attachAllLocalTracksToPeer(pc, peerEm) {
  if (!pc || pc.signalingState === "closed" || !localMediaStream) return;
  var senders = pc.getSenders ? pc.getSenders() : [];
  var vidTrack = (chaupalSocialState.isScreenSharing && localScreenStream)
    ? localScreenStream.getVideoTracks()[0]
    : localMediaStream.getVideoTracks()[0];
  var audTrack = localMediaStream.getAudioTracks()[0];
  var tracks = [audTrack, vidTrack].filter(Boolean);

  var addedNewKind = false;
  tracks.forEach(function(tr) {
    var existingSender = senders.find(function(s) { return s.track && s.track.kind === tr.kind; });
    if (existingSender) {
      if (existingSender.track !== tr && existingSender.replaceTrack) {
        existingSender.replaceTrack(tr).catch(function() {});
      }
    } else {
      try {
        var st = (tr === vidTrack && chaupalSocialState.isScreenSharing && localScreenStream) ? localScreenStream : localMediaStream;
        pc.addTrack(tr, st);
        addedNewKind = true;
      } catch (e) {}
    }
  });
  tuneRtpSenders(pc, peerEm);
  if (addedNewKind && pc.signalingState === "stable" && chaupalSocialState.activeCallSession && chaupalSocialState.activeCallSession.roomId && typeof window.kcRequestOrSendPairOffer === "function") {
    var _mRef = chaupalSocialState.peerMeta && chaupalSocialState.peerMeta[peerEm];
    if (_mRef && !_mRef.offerInFlight && (_mRef.appliedOfferId || _mRef.appliedAnswerForId)) {
      // [v115/v116] Clean in-place SDP renegotiation (skip if offer already in flight -> zero duplicate SDP!)
      window.kcRequestOrSendPairOffer(chaupalSocialState.activeCallSession.roomId, peerEm, false, false);
    }
  }
}

function kcQueueOutgoingIceCandidate(roomId, peerEm, candJson) {
  var m = chaupalSocialState.peerMeta[peerEm];
  if (!m || !candJson) return;
  m.pendingOutCands.push(candJson);
  var flushNow = function() {
    m.candFlushTimer = null;
    if (!m.pendingOutCands.length) return;
    var batch = m.pendingOutCands.splice(0, m.pendingOutCands.length);
    var roomRef = getConfRoomRef(roomId);
    if (!roomRef) return;
    var pairRef = roomRef.collection("pairs").doc(m.pairId);
    var fieldName = m.isOfferer ? "candsFromOfferer" : "candsFromAnswerer";
    var mapPatch = {};
    batch.forEach(function(cj) {
      m.outCandSeq = (m.outCandSeq || 0) + 1;
      var tag = (m.currentOfferId || "o").replace(/[^a-zA-Z0-9_]/g, "");
      mapPatch["c_" + tag + "_" + m.outCandSeq] = cj;
    });
    var docPatch = {};
    docPatch[fieldName] = mapPatch;
    pairRef.set(docPatch, { merge: true }).catch(function() {});
  };
  if ((m.outCandSeq || 0) < 2) {
    if (m.candFlushTimer) { clearTimeout(m.candFlushTimer); m.candFlushTimer = null; }
    flushNow();
    return;
  }
  if (m.candFlushTimer) return;
  m.candFlushTimer = setTimeout(flushNow, 35);
}

/* Serialized Offer creation per peer so concurrent triggers never race or drop tracks */
async function kcSendPairOffer(roomId, peerEm, iceRestartFlag, clearPairDoc) {
  var pc = chaupalSocialState.peerConnections[peerEm];
  var m = chaupalSocialState.peerMeta[peerEm];
  var roomRef = getConfRoomRef(roomId);
  if (!pc || !m || !roomRef || !m.isOfferer || pc.signalingState === "closed") return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  m.sigQueue = m.sigQueue.then(async function() {
    if (!pc || !m || pc.signalingState === "closed" || chaupalSocialState.peerConnections[peerEm] !== pc) return;
    if (m.offerInFlight) return;
    m.offerInFlight = true;
    m.lastAttemptAt = Date.now();
    try {
      attachAllLocalTracksToPeer(pc, peerEm);
      if (pc.signalingState !== "stable") {
        try { await pc.setLocalDescription({ type: "rollback" }); } catch (e) {}
      }
      var newOfferId = "off_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
      m.currentOfferId = newOfferId;

      var pairRef = roomRef.collection("pairs").doc(m.pairId);
      if (clearPairDoc) {
        m.pendingOutCands = [];
        m.appliedCandKeys = {};
        await pairRef.set({
          answer: null,
          candsFromOfferer: {},
          candsFromAnswerer: {},
          resetAt: Date.now()
        }).catch(function() {});
      }

      var offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
        iceRestart: !!iceRestartFlag
      });
      offer.sdp = kcOptimizeSdpForVoice(offer.sdp);
      await pc.setLocalDescription(offer);
      tuneRtpSenders(pc, peerEm);

      var offerObj = {
        id: newOfferId,
        fromEmail: myEm,
        sessionId: MY_CALL_SESSION_ID,
        type: pc.localDescription.type,
        sdp: pc.localDescription.sdp,
        at: Date.now()
      };
      await pairRef.set({ offer: offerObj, answer: null }, { merge: true });
    } catch (e) {
    } finally {
      m.offerInFlight = false;
    }
  });
  return m.sigQueue;
}

function kcRequestOrSendPairOffer(roomId, peerEm, iceRestartFlag, fullResetFlag) {
  var m = chaupalSocialState.peerMeta[peerEm];
  if (!m) return;
  if (m.isOfferer) {
    kcSendPairOffer(roomId, peerEm, !!iceRestartFlag, !!fullResetFlag);
  } else {
    var roomRef = getConfRoomRef(roomId);
    if (roomRef) {
      m.lastAttemptAt = Date.now();
      var patch = { renegReqAt: Date.now(), renegFromSession: MY_CALL_SESSION_ID };
      if (fullResetFlag) patch.fullResetReqAt = Date.now();
      roomRef.collection("pairs").doc(m.pairId).set(patch, { merge: true }).catch(function() {});
    }
  }
}

function createOrGetPerfectPeer(roomId, peerEmail, peerName, remoteSessionId, forceFreshBuild, clearPairOnOffer) {
  var peerEm = normConfEmail(peerEmail);
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!roomId || !peerEm || !myEm || peerEm === myEm) return null;

  var existing = chaupalSocialState.peerConnections[peerEm];
  var meta = chaupalSocialState.peerMeta[peerEm];

  if (existing && (forceFreshBuild || (remoteSessionId && meta && meta.remoteSessionId && meta.remoteSessionId !== remoteSessionId))) {
    closeSinglePeerConnection(peerEm);
    existing = null;
  }

  if (existing && existing.signalingState !== "closed") {
    if (remoteSessionId && meta) meta.remoteSessionId = remoteSessionId;
    if (peerName && meta) meta.name = peerName;
    attachAllLocalTracksToPeer(existing, peerEm);
    return existing;
  }

  var isOfferer = (myEm > peerEm);
  var pairId = getPairDocId(myEm, peerEm);
  var pc = new RTCPeerConnection(getRtcIceConfig());

  var mObj = {
    isOfferer: isOfferer,
    pairId: pairId,
    offerInFlight: false,
    currentOfferId: "",
    appliedOfferId: "",
    appliedAnswerForId: "",
    lastRenegHandled: Date.now() - 1000,
    lastFullResetHandled: Date.now() - 1000,
    remoteSessionId: remoteSessionId || "",
    name: peerName || peerEm,
    createdAt: Date.now(),
    lastAttemptAt: Date.now(),
    iceRetryCount: 0,
    pendingOutCands: [],
    candFlushTimer: null,
    outCandSeq: 0,
    appliedCandKeys: {},
    queuedInCands: [],
    sigQueue: Promise.resolve(),
    disconnectTimer: null,
    connectGraceTimer: null,
    lastPacketsLost: 0,
    lastPacketsRecv: 0
  };

  chaupalSocialState.peerConnections[peerEm] = pc;
  chaupalSocialState.peerMeta[peerEm] = mObj;
  rtcPeerConn = pc;

  var rStream = new MediaStream();
  chaupalSocialState.remoteStreams[peerEm] = rStream;
  remoteMediaStream = rStream;

  attachAllLocalTracksToPeer(pc, peerEm);

  // Fast 4.5s connect acceleration check if peer stalls during ICE gathering/negotiation
  mObj.connectGraceTimer = setTimeout(function() {
    if (!chaupalSocialState.activeCallSession || pc.signalingState === "closed") return;
    var ok = (pc.connectionState === "connected" || pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed");
    if (!ok) {
      kcRequestOrSendPairOffer(roomId, peerEm, true, false);
    }
  }, 4500);

  pc.ontrack = function(event) {
    var streamToUse = (event.streams && event.streams[0]) || null;
    var addTrackSafe = function(tr) {
      if (!tr) return;
      rStream.getTracks().forEach(function(oldT) {
        if (oldT.kind === tr.kind && oldT.id !== tr.id) {
          try { rStream.removeTrack(oldT); } catch (e) {}
        }
      });
      if (!rStream.getTracks().some(function(x) { return x.id === tr.id; })) {
        rStream.addTrack(tr);
      }
      tr.onunmute = function() {
        attachMediaStreamsToStage();
        syncPersistentCallStageDOM();
      };
      tr.onmute = function() { syncPersistentCallStageDOM(); };
    };
    if (streamToUse) streamToUse.getTracks().forEach(addTrackSafe);
    else if (event.track) addTrackSafe(event.track);

    chaupalSocialState.remoteStreams[peerEm] = rStream;
    chaupalSocialState.peerStatuses[peerEm] = "connected";
    if (chaupalSocialState.activeCallSession) chaupalSocialState.activeCallSession.status = "connected";
    stopOutgoingRingbackSynth();
    attachMediaStreamsToStage();
    syncPersistentCallStageDOM();
  };

  pc.onicecandidate = function(event) {
    if (event.candidate) {
      kcQueueOutgoingIceCandidate(roomId, peerEm, event.candidate.toJSON());
    }
  };

  pc.oniceconnectionstatechange = function() {
    if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
      mObj.iceRetryCount = 0;
      if (mObj.disconnectTimer) { clearTimeout(mObj.disconnectTimer); mObj.disconnectTimer = null; }
      if (mObj.connectGraceTimer) { clearTimeout(mObj.connectGraceTimer); mObj.connectGraceTimer = null; }
      chaupalSocialState.peerStatuses[peerEm] = "connected";
      stopOutgoingRingbackSynth();
      attachMediaStreamsToStage();
      syncPersistentCallStageDOM();
      return;
    }
    if (pc.iceConnectionState === "failed") {
      kcRecoverPeerConnection(roomId, peerEm);
    } else if (pc.iceConnectionState === "disconnected") {
      if (mObj.disconnectTimer) clearTimeout(mObj.disconnectTimer);
      mObj.disconnectTimer = setTimeout(function() {
        if (pc.iceConnectionState === "disconnected" || pc.iceConnectionState === "failed") {
          kcRecoverPeerConnection(roomId, peerEm);
        }
      }, 2500);
    }
    syncPersistentCallStageDOM();
  };

  pc.onconnectionstatechange = function() {
    if (pc.connectionState === "connected") {
      mObj.iceRetryCount = 0;
      if (mObj.connectGraceTimer) { clearTimeout(mObj.connectGraceTimer); mObj.connectGraceTimer = null; }
      chaupalSocialState.peerStatuses[peerEm] = "connected";
      if (chaupalSocialState.activeCallSession) chaupalSocialState.activeCallSession.status = "connected";
      stopOutgoingRingbackSynth();
      attachMediaStreamsToStage();
    } else if (pc.connectionState === "failed") {
      kcRecoverPeerConnection(roomId, peerEm);
    }
    syncPersistentCallStageDOM();
  };

  var roomRef = getConfRoomRef(roomId);
  if (roomRef) {
    var pairRef = roomRef.collection("pairs").doc(pairId);
    if (chaupalSocialState.pairUnsubs[peerEm]) {
      try { chaupalSocialState.pairUnsubs[peerEm](); } catch (e) {}
    }
    chaupalSocialState.pairUnsubs[peerEm] = pairRef.onSnapshot(function(snap) {
      if (!snap.exists || pc.signalingState === "closed") return;
      var pd = snap.data() || {};
      mObj.sigQueue = mObj.sigQueue.then(async function() {
        if (pc.signalingState === "closed" || chaupalSocialState.peerConnections[peerEm] !== pc) return;
        try {
          if (mObj.isOfferer) {
            var ans = pd.answer;
            var ansTargetId = ans && (ans.forOfferId || String(ans.forSeq || ""));
            if (ans && ans.sdp && ansTargetId && ansTargetId === mObj.currentOfferId && mObj.appliedAnswerForId !== ansTargetId) {
              if (pc.signalingState === "have-local-offer") {
                mObj.appliedAnswerForId = ansTargetId;
                await pc.setRemoteDescription(new RTCSessionDescription({ type: "answer", sdp: ans.sdp }));
                while (mObj.queuedInCands.length) {
                  var qc = mObj.queuedInCands.shift();
                  try { await pc.addIceCandidate(new RTCIceCandidate(qc)); } catch (e) {}
                }
                attachMediaStreamsToStage();
                syncPersistentCallStageDOM();
              }
            }
            if (pd.fullResetReqAt && Number(pd.fullResetReqAt) > Number(mObj.lastFullResetHandled || 0)) {
              mObj.lastFullResetHandled = Number(pd.fullResetReqAt);
              mObj.lastRenegHandled = Math.max(Number(mObj.lastRenegHandled || 0), Number(pd.renegReqAt || 0));
              createOrGetPerfectPeer(roomId, peerEm, mObj.name, mObj.remoteSessionId, true, true);
              return;
            }
            if (pd.renegReqAt && Number(pd.renegReqAt) > Number(mObj.lastRenegHandled || 0)) {
              mObj.lastRenegHandled = Number(pd.renegReqAt);
              // [v115 CRITICAL DEADLOCK FIX]: NEVER `await kcSendPairOffer` inside `mObj.sigQueue.then(...)` — kcSendPairOffer chains onto mObj.sigQueue itself!
              kcSendPairOffer(roomId, peerEm, true, false);
            }
            var remCandsA = pd.candsFromAnswerer || {};
            var keysA = Object.keys(remCandsA);
            for (var ia = 0; ia < keysA.length; ia++) {
              var ckA = keysA[ia];
              if (mObj.appliedCandKeys[ckA]) continue;
              mObj.appliedCandKeys[ckA] = true;
              var entryA = remCandsA[ckA];
              var cjA = (entryA && entryA.c) ? entryA.c : entryA;
              if (!cjA) continue;
              if (pc.remoteDescription && pc.remoteDescription.type) {
                try { await pc.addIceCandidate(new RTCIceCandidate(cjA)); } catch (e) {}
              } else {
                mObj.queuedInCands.push(cjA);
              }
            }
          } else {
            var off = pd.offer;
            var offId = off && (off.id || String(off.seq || ""));
            if (off && off.sdp && offId && offId !== mObj.appliedOfferId) {
              mObj.appliedOfferId = offId;
              mObj.currentOfferId = offId;
              mObj.lastAttemptAt = Date.now();
              if (pc.signalingState !== "stable") {
                try { await pc.setLocalDescription({ type: "rollback" }); } catch (e) {}
              }
              await pc.setRemoteDescription(new RTCSessionDescription({ type: "offer", sdp: off.sdp }));
              attachAllLocalTracksToPeer(pc, peerEm);
              var answer = await pc.createAnswer();
              answer.sdp = kcOptimizeSdpForVoice(answer.sdp);
              await pc.setLocalDescription(answer);
              tuneRtpSenders(pc, peerEm);

              await pairRef.set({
                answer: {
                  forOfferId: offId,
                  fromEmail: myEm,
                  sessionId: MY_CALL_SESSION_ID,
                  type: pc.localDescription.type,
                  sdp: pc.localDescription.sdp,
                  at: Date.now()
                }
              }, { merge: true });

              while (mObj.queuedInCands.length) {
                var qc2 = mObj.queuedInCands.shift();
                try { await pc.addIceCandidate(new RTCIceCandidate(qc2)); } catch (e) {}
              }
            }
            var remCandsO = pd.candsFromOfferer || {};
            var keysO = Object.keys(remCandsO);
            for (var io = 0; io < keysO.length; io++) {
              var ckO = keysO[io];
              if (mObj.appliedCandKeys[ckO]) continue;
              mObj.appliedCandKeys[ckO] = true;
              var entryO = remCandsO[ckO];
              var cjO = (entryO && entryO.c) ? entryO.c : entryO;
              if (!cjO) continue;
              if (pc.remoteDescription && pc.remoteDescription.type) {
                try { await pc.addIceCandidate(new RTCIceCandidate(cjO)); } catch (e) {}
              } else {
                mObj.queuedInCands.push(cjO);
              }
            }
          }
        } catch (e) {}
      });
    });

    if (mObj.isOfferer) {
      kcSendPairOffer(roomId, peerEm, false, !!clearPairOnOffer);
    }
  }

  return pc;
}

function kcRecoverPeerConnection(roomId, peerEm) {
  var mObj = chaupalSocialState.peerMeta[peerEm];
  var pc = chaupalSocialState.peerConnections[peerEm];
  if (!mObj || !pc || !chaupalSocialState.activeCallSession) return;
  if (mObj.iceRetryCount >= 10) return;
  mObj.iceRetryCount += 1;
  mObj.lastAttemptAt = Date.now();

  if (mObj.iceRetryCount === 2 || mObj.iceRetryCount === 5 || mObj.iceRetryCount === 8) {
    var savedName = mObj.name;
    var savedSid = mObj.remoteSessionId;
    var wasOfferer = mObj.isOfferer;
    var freshPc = createOrGetPerfectPeer(roomId, peerEm, savedName, savedSid, true, wasOfferer);
    if (freshPc && !wasOfferer) {
      kcRequestOrSendPairOffer(roomId, peerEm, true, true);
    }
    return;
  }

  try { if (pc.restartIce) pc.restartIce(); } catch (e) {}
  kcRequestOrSendPairOffer(roomId, peerEm, true, false);
}

function forceReconnectPeer(peerEmail) {
  var cs = chaupalSocialState.activeCallSession;
  var pe = normConfEmail(peerEmail);
  if (!cs || !cs.roomId || !pe) return;
  var meta = chaupalSocialState.peerMeta[pe];
  var savedName = (meta && meta.name) || pe;
  var savedSid = (meta && meta.remoteSessionId) || "";
  var wasOfferer = !!(meta ? meta.isOfferer : (normConfEmail(state.currentUser && state.currentUser.email) > pe));
  closeSinglePeerConnection(pe);
  var pc = createOrGetPerfectPeer(cs.roomId, pe, savedName, savedSid, true, wasOfferer);
  if (pc && !wasOfferer) {
    kcRequestOrSendPairOffer(cs.roomId, pe, true, true);
  }
  syncPersistentCallStageDOM();
  showToast("↻ " + savedName + " का कनेक्शन रीफ़्रेश किया जा रहा है...");
}

/* ---------------- 9. ROOM SIGNALS, WATCHDOG & INCOMING CALLS ---------------- */
function subscribeConfRoomSignals(roomId, myEmail) {
  var myEm = normConfEmail(myEmail);
  var roomRef = getConfRoomRef(roomId);
  if (!roomRef || !myEm) return;

  if (calleeCandidatesUnsub) { try { calleeCandidatesUnsub(); } catch (e) {} calleeCandidatesUnsub = null; }
  if (callChatUnsub) { try { callChatUnsub(); } catch (e) {} callChatUnsub = null; }
  if (callReactUnsub) { try { callReactUnsub(); } catch (e) {} callReactUnsub = null; }

  var joinFloorTs = (chaupalSocialState.callJoinedAt || Date.now()) - 15000;

  calleeCandidatesUnsub = roomRef.onSnapshot(function(snap) {
    var d = snap.data();
    if (!d) return;
    if (d.status === "ended") {
      showToast("कॉल समाप्त हुई");
      stopChaupalCallSession(true);
      return;
    }

    chaupalSocialState.sharedPoemData = (d.sharedPoem && (d.sharedPoem.content || d.sharedPoem.image)) ? d.sharedPoem : null;

    if (d.muteAllAt && Number(d.muteAllAt) > (chaupalSocialState.lastMuteAllAt || 0) && Number(d.muteAllAt) > chaupalSocialState.callJoinedAt) {
      chaupalSocialState.lastMuteAllAt = Number(d.muteAllAt);
      if (normConfEmail(d.muteAllBy) !== myEm && !isAudioMuted) {
        isAudioMuted = true;
        if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = false; });
        kcWriteAtomicPeerState(roomId, myEm, { audioMuted: true });
        showToast("🔇 मंच संचालक द्वारा आपका माइक म्यूट किया गया");
      }
    }

    var parts = kcExtractParticipantsFromRoomDoc(d);
    var myEntry = parts.find(function(p) { return normConfEmail(p.email) === myEm; });
    if (myEntry && (myEntry.status === "left" || myEntry.status === "removed")) {
      stopChaupalCallSession(true);
      return;
    }
    if (chaupalSocialState.activeCallSession) {
      chaupalSocialState.activeCallSession.participants = parts;
      if (d.callerEmail) chaupalSocialState.activeCallSession.callerEmail = d.callerEmail;
    }

    var anyConnected = false;
    parts.forEach(function(pt) {
      var pe = normConfEmail(pt.email);
      if (!pe || pe === myEm) return;
      var pSt = pt.status || "ringing";
      chaupalSocialState.peerStatuses[pe] = pSt;
      if (pSt === "connected" || pSt === "accepted") {
        anyConnected = true;
        createOrGetPerfectPeer(roomId, pe, pt.name || pe, pt.sessionId || "", false, false);
      } else if (pSt === "left" || pSt === "declined" || pSt === "removed") {
        closeSinglePeerConnection(pe);
      }
    });

    if (anyConnected && chaupalSocialState.activeCallSession) {
      chaupalSocialState.activeCallSession.status = "connected";
      stopOutgoingRingbackSynth();
      if (_ringTimeoutId) { clearTimeout(_ringTimeoutId); _ringTimeoutId = null; }
    }
    syncPersistentCallStageDOM();
  });

  callChatUnsub = roomRef.collection("chat").onSnapshot(function(snap) {
    var list = [];
    snap.forEach(function(doc) { list.push(Object.assign({ id: doc.id }, doc.data() || {})); });
    list.sort(function(a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });
    var prevLen = (chaupalSocialState.callChatMsgs || []).length;
    chaupalSocialState.callChatMsgs = list;
    if (list.length > prevLen && !chaupalSocialState.isChatDrawerOpen) {
      var newest = list[list.length - 1];
      if (newest && normConfEmail(newest.fromEmail) !== myEm) {
        chaupalSocialState.unreadCallChat = (chaupalSocialState.unreadCallChat || 0) + (list.length - prevLen);
        showToast("💬 " + (newest.fromName || "सदस्य") + ": " + String(newest.text || "").slice(0, 48));
      }
    }
    if (chaupalSocialState.isChatDrawerOpen) renderCallChatDrawerContent();
    syncPersistentCallStageDOM();
  });

  callReactUnsub = roomRef.collection("reactions").onSnapshot(function(snap) {
    snap.docChanges().forEach(function(chg) {
      if (chg.type !== "added") return;
      var rx = chg.doc.data() || {};
      var rxId = chg.doc.id;
      if (chaupalSocialState.processedReactions[rxId]) return;
      chaupalSocialState.processedReactions[rxId] = true;
      if (Number(rx.createdAt || 0) < joinFloorTs) return;
      if (normConfEmail(rx.fromEmail) !== myEm) {
        kcSpawnCallReactionBurst(rx.emoji || "👏");
        showToast((rx.fromName || "सदस्य") + ": " + (rx.label || rx.emoji || "👏"));
      }
    });
  });
}

function startCallHealthWatchdog() {
  stopCallHealthWatchdog();
  kcStartVadLoop();
  _callHealthWatchdogId = setInterval(function() {
    var cs = chaupalSocialState.activeCallSession;
    if (!cs || !cs.roomId) return;
    if (!window.__KC_RTC_HYPERNOVA_V1696__) attachMediaStreamsToStage();
  }, 5000);

  if (_callHeartbeatTimer) clearInterval(_callHeartbeatTimer);
  _callHeartbeatTimer = setInterval(function() {
    var cs = chaupalSocialState.activeCallSession;
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
    if (cs && cs.roomId && myEm) {
      kcWriteAtomicPeerState(cs.roomId, myEm, {
        status: "connected",
        sessionId: MY_CALL_SESSION_ID,
        audioMuted: !!isAudioMuted,
        videoMuted: !!isVideoMuted,
        handRaised: !!chaupalSocialState.isHandRaised,
        heartbeatAt: Date.now()
      });
    }
  }, 20000);
}

function stopCallHealthWatchdog() {
  if (_callHealthWatchdogId) { clearInterval(_callHealthWatchdogId); _callHealthWatchdogId = null; }
  if (_callHeartbeatTimer) { clearInterval(_callHeartbeatTimer); _callHeartbeatTimer = null; }
  kcStopVadLoop();
}

var _kcDismissedCallRooms = {};
var _kcOutgoingRingTimeout = null;
window.kcMarkCallRoomDismissed = function(roomId) {
  if (!roomId) return;
  _kcDismissedCallRooms[String(roomId)] = Date.now();
};
window.kcIsCallRoomDismissed = function(roomId) {
  if (!roomId) return false;
  var ts = _kcDismissedCallRooms[String(roomId)] || 0;
  return !!(ts && (Date.now() - ts) < 600000);
};

function listenForIncomingCalls(myEmail) {
  var me = normConfEmail(myEmail);
  if (!db || !me) return;
  if (incomingCallsUnsub) { try { incomingCallsUnsub(); } catch (e) {} incomingCallsUnsub = null; }

  incomingCallsUnsub = db.collection(ROOT_COL).doc("live_calls").collection("rooms")
    .where("status", "in", ["ringing", "connected"])
    .onSnapshot(function(snap) {
      var activeRoom = null;
      var ringingRoom = null;
      var nowTs = Date.now();
      var persistedRoomId = getPersistedActiveCallRoomId(me);

      snap.forEach(function(doc) {
        var d = Object.assign({ id: doc.id }, doc.data() || {});
        var created = Number(d.createdAt || d.updatedAt || 0);
        var updated = Number(d.updatedAt || d.createdAt || 0);
        if (created && (nowTs - created) > 10800000) return;

        var parts = kcExtractParticipantsFromRoomDoc(d);
        var myPart = parts.find(function(p) { return normConfEmail(p.email) === me; });
        var isCallee = normConfEmail(d.calleeEmail) === me;
        var isCaller = normConfEmail(d.callerEmail) === me;
        if (!myPart && !isCallee && !isCaller) return;

        var mySt = myPart ? myPart.status : (isCallee ? (d.status || "ringing") : "connected");
        if (mySt === "left" || mySt === "declined" || mySt === "removed" || mySt === "missed") return;

        if (mySt === "connected" || mySt === "accepted") {
          var hasActivePeer = parts.some(function(p) {
            var pe = normConfEmail(p.email);
            return pe && pe !== me && (p.status === "connected" || p.status === "accepted" || (p.status === "ringing" && (nowTs - Number(p.updatedAt || created || 0)) < 55000));
          });
          if (hasActivePeer && (persistedRoomId === d.id || isCaller || (nowTs - created < 900000))) {
            activeRoom = d;
          }
        } else if (mySt === "ringing" && d.status !== "ended" && d.status !== "declined") {
          // [ZERO GHOST CALL SHIELD] Strict 50s freshness window + never re-ring locally dismissed/ended rooms!
          var inviteTs = Number((myPart && myPart.updatedAt) || updated || created || 0);
          var isFreshInvite = !!(inviteTs && (nowTs - inviteTs) <= 50000);
          if (isFreshInvite && !window.kcIsCallRoomDismissed(d.id)) {
            ringingRoom = d;
          }
        }
      });

      var curCs = chaupalSocialState.activeCallSession;
      if (curCs && curCs.roomId) {
        var matchedDoc = null;
        snap.forEach(function(doc) { if (doc.id === curCs.roomId) matchedDoc = Object.assign({ id: doc.id }, doc.data() || {}); });
        var isFromCache = !!(snap && snap.metadata && snap.metadata.fromCache);
        var joinAgeMs = Date.now() - Number(chaupalSocialState.callJoinedAt || curCs.startedAt || 0);
        if (!matchedDoc) {
          // v26.05 FIX: Never kill a freshly answered / connecting call on empty local-cache snapshot!
          if (isFromCache || curCs.status === "connecting" || joinAgeMs < 9000) {
            return;
          }
          stopChaupalCallSession(true);
          return;
        }
        if (matchedDoc.status === "ended") {
          stopChaupalCallSession(true);
          return;
        }
        var freshParts = kcExtractParticipantsFromRoomDoc(matchedDoc);
        var meRow = freshParts.find(function(p) { return normConfEmail(p.email) === me; });
        if (meRow && (meRow.status === "left" || meRow.status === "removed")) {
          if (curCs.status === "connecting" && joinAgeMs < 3500) return;
          stopChaupalCallSession(true);
          return;
        }
        curCs.participants = freshParts;
        var mediaReadyForPeer = !!(localMediaStream && localMediaStream.active);
        freshParts.forEach(function(pt) {
          var pe = normConfEmail(pt.email);
          if (!pe || pe === me) return;
          var pSt = pt.status || "ringing";
          chaupalSocialState.peerStatuses[pe] = pSt;
          if (pSt === "connected" || pSt === "accepted") {
            if (mediaReadyForPeer) {
              curCs.status = "connected";
              if (_kcOutgoingRingTimeout) { clearTimeout(_kcOutgoingRingTimeout); _kcOutgoingRingTimeout = null; }
              stopOutgoingRingbackSynth();
              createOrGetPerfectPeer(curCs.roomId, pe, pt.name || pe, pt.sessionId || "", false, false);
            }
          } else if (pSt === "left" || pSt === "declined" || pSt === "removed") {
            closeSinglePeerConnection(pe);
          }
        });
        syncPersistentCallStageDOM();
        if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
        return;
      }

      if (activeRoom) {
        chaupalSocialState.ongoingConferenceDoc = activeRoom;
      } else {
        chaupalSocialState.ongoingConferenceDoc = null;
      }

      if (ringingRoom) {
        if (!chaupalSocialState.incomingCallDoc || chaupalSocialState.incomingCallDoc.id !== ringingRoom.id) {
          chaupalSocialState.incomingCallDoc = ringingRoom;
          showIncomingCallOverlay(ringingRoom);
        }
      } else if (chaupalSocialState.incomingCallDoc) {
        chaupalSocialState.incomingCallDoc = null;
        hideIncomingCallOverlay();
      }
      if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
    });
}

function showIncomingCallOverlay(callDoc) {
  var ov = document.getElementById("global-incoming-call-overlay");
  var card = document.getElementById("global-incoming-call-card");
  if (!ov || !card || !callDoc) return;
  var isVid = (callDoc.callType === "video");
  var callerNm = callDoc.callerName || callDoc.callerEmail || "काव्य चौपाल सदस्य";
  var parts = kcExtractParticipantsFromRoomDoc(callDoc);
  var confBadge = parts.length > 2 ? ("<div style=\"font-size:12px; color:#FDE047; margin-bottom:6px;\">👥 ग्रुप कॉन्फ्रेंस (" + parts.length + " सदस्य)</div>") : "";
  card.innerHTML =
    confBadge +
    "<div style=\"font-size:50px; margin-bottom:8px; animation:ringShake 1.2s infinite;\">" + (isVid ? "📹" : "📞") + "</div>" +
    "<div style=\"font-size:12px; color:#F7DC8B; letter-spacing:1px; margin-bottom:4px;\">इनकमिंग " + (isVid ? "वीडियो" : "ऑडियो") + " कॉल</div>" +
    "<h3 class=\"font-royal\" style=\"font-size:24px; color:#FFF9EC; margin:0 0 6px;\">" + esc(callerNm) + "</h3>" +
    "<div style=\"font-size:13px; color:#E2E8F0; margin-bottom:20px;\">" + esc(callDoc.targetLabel || "काव्य चौपाल लाइव कॉल") + "</div>" +
    "<div style=\"display:flex; gap:12px; justify-content:center; flex-wrap:wrap;\">" +
      "<button type=\"button\" class=\"btn-approve\" style=\"padding:12px 22px; font-size:14px; border-radius:999px;\" onclick=\"acceptIncomingCall(false)\">" + (isVid ? "📹 वीडियो उठाएँ" : "📞 कॉल उठाएँ") + "</button>" +
      (isVid ? "<button type=\"button\" class=\"call-ctrl-btn\" style=\"padding:12px 16px; background:rgba(21,128,61,0.35);\" onclick=\"acceptIncomingCall(true)\">🎙️ ऑडियो में जुड़ें</button>" : "") +
      "<button type=\"button\" class=\"btn-reject\" style=\"padding:12px 20px; font-size:14px; border-radius:999px; background:#DC2626; color:#fff;\" onclick=\"declineIncomingCall()\">✕ काटें</button>" +
    "</div>";
  ov.style.display = "flex";
  startRingtoneSynth();
  if (_ringTimeoutId) clearTimeout(_ringTimeoutId);
  _ringTimeoutId = setTimeout(function() {
    if (chaupalSocialState.incomingCallDoc && chaupalSocialState.incomingCallDoc.id === callDoc.id) {
      declineIncomingCall(true);
    }
  }, 45000);
}

function hideIncomingCallOverlay() {
  stopRingtoneSynth();
  try { if (window.KCNativeNotify && typeof window.KCNativeNotify.stopIncomingCallRing === "function") window.KCNativeNotify.stopIncomingCallRing(); } catch (e) {}
  if (_ringTimeoutId) { clearTimeout(_ringTimeoutId); _ringTimeoutId = null; }
  var ov = document.getElementById("global-incoming-call-overlay");
  if (ov) ov.style.display = "none";
}

/* ---------------- 10. START, JOIN, ACCEPT, LEAVE & END CALL ---------------- */
async function startChaupalCallSession(callType, label, peerEmail, peerName, extraTargets) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    showToast("⚠️ इंटरनेट कनेक्शन बंद है — कृपया नेटवर्क चालू करके कॉल करें");
    return;
  }
  if (!state.currentUser || !state.currentUser.email) {
    showToast("कॉल करने के लिए कृपया पहले लॉगिन करें");
    return;
  }
  if (chaupalSocialState.activeCallSession) {
    toggleCallFullScreenMode();
    showToast("पहले से एक कॉल सक्रिय है");
    return;
  }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myName = (meObj && meObj.name) || state.currentUser.displayName || me.split("@")[0];

  var targetList = [];
  var seenTargets = {};
  var pushTarget = function(emVal, nmVal) {
    var cleanEm = normConfEmail(emVal);
    if (!cleanEm || cleanEm === me || seenTargets[cleanEm]) return;
    seenTargets[cleanEm] = true;
    targetList.push({ email: cleanEm, name: (nmVal || cleanEm).trim() });
  };

  if (Array.isArray(extraTargets) && extraTargets.length) {
    extraTargets.forEach(function(item) { if (item && item.email) pushTarget(item.email, item.name); });
  } else {
    var resolvedPeer = (typeof resolveTargetEmailForPerson === "function")
      ? resolveTargetEmailForPerson(peerEmail || chaupalSocialState.selectedPeerEmail || "", peerName || label || "")
      : (peerEmail || chaupalSocialState.selectedPeerEmail || "");
    pushTarget(resolvedPeer, peerName || label || resolvedPeer);
  }

  isAudioMuted = false;
  isVideoMuted = (callType === "audio" || chaupalSocialState.networkMode === "audio_only");
  chaupalSocialState.isHandRaised = false;
  chaupalSocialState.isScreenSharing = false;
  chaupalSocialState.sharedPoemData = null;
  chaupalSocialState.callChatMsgs = [];
  chaupalSocialState.unreadCallChat = 0;

  var roomId = "call_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var nowTs = Date.now();
  var peerMap = {};
  peerMap[safeConfPeerKey(me)] = {
    email: me, name: myName, status: "connected", sessionId: MY_CALL_SESSION_ID,
    audioMuted: isAudioMuted, videoMuted: isVideoMuted, handRaised: false, heartbeatAt: nowTs, updatedAt: nowTs
  };
  targetList.forEach(function(t) {
    peerMap[safeConfPeerKey(t.email)] = {
      email: t.email, name: t.name, status: "ringing", sessionId: "",
      audioMuted: false, videoMuted: (callType === "audio"), handRaised: false, updatedAt: nowTs
    };
  });

  var participants = Object.keys(peerMap).map(function(k) { return peerMap[k]; });
  var stageTitle = targetList.length > 1
    ? (label || ((targetList.length + 1) + " सदस्यों की कॉन्फ्रेंस"))
    : ((targetList[0] && targetList[0].name) || label || "चौपाल सदस्य");

  chaupalSocialState.callType = callType;
  chaupalSocialState.callMode = callType;
  chaupalSocialState.isCallMinimized = false;
  chaupalSocialState.isInviteDrawerOpen = false;
  chaupalSocialState.isChatDrawerOpen = false;
  chaupalSocialState.isStageDrawerOpen = false;
  chaupalSocialState.callJoinedAt = nowTs;
  chaupalSocialState.peerStatuses = {};
  targetList.forEach(function(t) { chaupalSocialState.peerStatuses[t.email] = "ringing"; });

  chaupalSocialState.activeCallSession = {
    roomId: roomId,
    type: callType,
    target: stageTitle,
    targetLabel: stageTitle,
    callerEmail: me,
    peerEmail: (targetList[0] && targetList[0].email) || "",
    participants: participants,
    status: "ringing",
    isCaller: true
  };
  persistActiveCallRoomId(roomId, me);
  kcRequestCallWakeLock();
  startCallTimer();
  syncPersistentCallStageDOM();
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();

  kcEnterNativeCallAudio(callType === "video");
  var roomRef = getConfRoomRef(roomId);
  var mediaPromise = setupLocalMedia(callType);
  var roomPromise = roomRef ? roomRef.set({
    callerEmail: me,
    callerName: myName,
    calleeEmail: (targetList[0] && targetList[0].email) || "",
    calleeName: (targetList[0] && targetList[0].name) || "",
    targetLabel: stageTitle,
    callType: callType,
    status: "ringing",
    participants: participants,
    peerMap: peerMap,
    createdAt: nowTs,
    updatedAt: nowTs
  }) : Promise.resolve();

  var roomWriteErr = null;
  var safeRoomPromise = roomPromise.catch(function(err) {
    roomWriteErr = err || new Error("room_write_failed");
    return null;
  });
  await Promise.all([mediaPromise, safeRoomPromise]);
  // [v25.30] If caller hung up while mic/camera permission dialog was open, abort cleanly WITHOUT ringing receiver!
  if (!chaupalSocialState.activeCallSession || chaupalSocialState.activeCallSession.roomId !== roomId) {
    try { if (roomRef && !roomWriteErr) roomRef.set({ status: "ended", endedAt: Date.now() }, { merge: true }).catch(function() {}); } catch (e) {}
    return;
  }
  if (roomWriteErr) {
    var errCode = String((roomWriteErr && roomWriteErr.code) || "");
    var errMsg = (errCode.indexOf("resource-exhausted") !== -1)
      ? "⚠️ Firebase का आज का मुफ़्त Write कोटा पूरा हो गया है — दोपहर 1:30 बजे रीसेट होते ही कॉल स्वतः चालू हो जाएगी।"
      : ("⚠️ कॉल रूम सर्वर पर सेव नहीं हो सका: " + String((roomWriteErr && roomWriteErr.message) || errCode || "नेटवर्क जाँचें").slice(0, 80));
    showToast(errMsg);
    stopChaupalCallSession(true);
    return;
  }
  if (!localMediaStream) {
    stopChaupalCallSession(true);
    return;
  }
  // [v25.28] Dispatch FCM ring ONLY AFTER room doc & local media are 100% confirmed — ZERO phantom rings or race conditions!
  if (typeof window.kcSendFreePush === "function" && targetList.length) {
    try {
      var _cleanEm = function(v) { return String(v || "").trim().toLowerCase(); };
      var expandedTargets = [];
      targetList.forEach(function(t) {
        var rawEm = _cleanEm(t && t.email);
        if (rawEm) expandedTargets.push(rawEm);
        var nm = (t && t.name) ? String(t.name).trim() : "";
        if (nm && window.state && Array.isArray(state.poets)) {
          state.poets.forEach(function(p) {
            if (p && p.ownerEmail && String(p.name || "").trim() === nm) {
              expandedTargets.push(_cleanEm(p.ownerEmail));
            }
          });
        }
        if (nm && window.state && Array.isArray(state.admins)) {
          state.admins.forEach(function(a) {
            if (a && a.ownerEmail && String(a.name || "").trim() === nm) {
              expandedTargets.push(_cleanEm(a.ownerEmail));
            }
          });
        }
      });
      expandedTargets = expandedTargets.filter(function(v, i, a) { return v && v !== me && a.indexOf(v) === i; });
      if (expandedTargets.length) {
        window.kcSendFreePush({
          type: "incoming_call",
          roomId: roomId,
          callerName: myName,
          callerEmail: me,
          callType: callType,
          targetEmails: expandedTargets
        });
      }
    } catch (pushErr) {}
  }

  startCallHealthWatchdog();
  subscribeConfRoomSignals(roomId, me);
  startOutgoingRingbackSynth();
  if (_kcOutgoingRingTimeout) clearTimeout(_kcOutgoingRingTimeout);
  _kcOutgoingRingTimeout = setTimeout(function() {
    _kcOutgoingRingTimeout = null;
    var actCs = chaupalSocialState.activeCallSession;
    if (!actCs || actCs.roomId !== roomId) return;
    var anyJoined = (actCs.participants || []).some(function(p) {
      var pe = normConfEmail(p && p.email);
      return pe && pe !== me && (p.status === "connected" || p.status === "accepted");
    });
    if (!anyJoined) {
      showToast("📵 कोई उत्तर नहीं मिला — मिस्ड कॉल सूचना भेज दी गई");
      stopChaupalCallSession(false, "missed");
    }
  }, 45000);
  showToast(targetList.length > 1 ? ("📞 " + targetList.length + " सदस्यों को कॉन्फ्रेंस रिंग जा रही है...") : ("📞 " + stageTitle + " को कॉल किया जा रहा है..."));
}

async function rejoinActiveRoomSession(callDoc, audioOnlyAnswer) {
  try { if (window.chaupalSocialState) chaupalSocialState.callJoinedAt = Date.now(); } catch (e) {}
  if (!callDoc || !callDoc.id || !state.currentUser || !state.currentUser.email) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myName = (meObj && meObj.name) || state.currentUser.displayName || me.split("@")[0];
  var cType = audioOnlyAnswer ? "audio" : (callDoc.callType || "video");

  isAudioMuted = false;
  isVideoMuted = (cType === "audio" || chaupalSocialState.networkMode === "audio_only");
  chaupalSocialState.isHandRaised = false;
  chaupalSocialState.isScreenSharing = false;
  chaupalSocialState.callChatMsgs = [];
  chaupalSocialState.unreadCallChat = 0;

  if (typeof window.kcMarkCallRoomDismissed === "function") window.kcMarkCallRoomDismissed(callDoc.id);
  if (typeof window.kcSendFreePush === "function" && me) {
    window.kcSendFreePush({ type: "call_answered", roomId: callDoc.id || "", targetEmails: [me] });
  }
  var parts = kcExtractParticipantsFromRoomDoc(callDoc);
  var nowTs = Date.now();
  var myRec = {
    email: me, name: myName, status: "connected", sessionId: MY_CALL_SESSION_ID,
    audioMuted: isAudioMuted, videoMuted: isVideoMuted, handRaised: false, heartbeatAt: nowTs, updatedAt: nowTs
  };
  var idx = parts.findIndex(function(p) { return normConfEmail(p.email) === me; });
  if (idx >= 0) parts[idx] = Object.assign({}, parts[idx], myRec);
  else parts.push(myRec);

  chaupalSocialState.callType = cType;
  chaupalSocialState.callMode = cType;
  chaupalSocialState.isCallMinimized = false;
  chaupalSocialState.callJoinedAt = nowTs;
  chaupalSocialState.ongoingConferenceDoc = null;
  chaupalSocialState.activeCallSession = {
    roomId: callDoc.id,
    type: cType,
    target: callDoc.targetLabel || callDoc.callerName || callDoc.calleeName || "काव्य चौपाल कॉन्फ्रेंस",
    callerEmail: callDoc.callerEmail || "",
    participants: parts,
    status: "connected",
    isCaller: normConfEmail(callDoc.callerEmail) === me
  };
  persistActiveCallRoomId(callDoc.id, me);
  kcRequestCallWakeLock();
  startCallTimer();
  syncPersistentCallStageDOM();
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();

  // [v114 STRICT CAMERA-FIRST JOIN ORDER]: Acquire local Mic+Camera 100% BEFORE writing status:"connected" to Firestore!
  // Prevents early peers from sending SDP offers before receiver's camera track exists (fixes missing video in 3+ person calls!).
  kcEnterNativeCallAudio(cType === "video");
  var stream = await setupLocalMedia(cType);
  if (!stream) {
    stopChaupalCallSession(true);
    return;
  }
  if (!chaupalSocialState.activeCallSession || chaupalSocialState.activeCallSession.roomId !== callDoc.id) return;

  myRec.audioMuted = !!isAudioMuted;
  myRec.videoMuted = !!isVideoMuted || !(stream.getVideoTracks && stream.getVideoTracks().some(function(t) { return t && t.readyState === "live"; }));
  myRec.updatedAt = Date.now();
  myRec.heartbeatAt = myRec.updatedAt;
  var roomRef = getConfRoomRef(callDoc.id);
  if (roomRef) {
    var payload = { status: "connected", updatedAt: Date.now(), peerMap: {} };
    payload.peerMap[safeConfPeerKey(me)] = myRec;
    await roomRef.set(payload, { merge: true }).catch(function() {});
  }

  startCallHealthWatchdog();
  subscribeConfRoomSignals(callDoc.id, me);

  if (chaupalSocialState.activeCallSession && Array.isArray(chaupalSocialState.activeCallSession.participants) && chaupalSocialState.activeCallSession.participants.length) {
    parts = chaupalSocialState.activeCallSession.participants;
  }

  parts.forEach(function(pt) {
    var pe = normConfEmail(pt.email);
    if (pe && pe !== me && (pt.status === "connected" || pt.status === "accepted")) {
      chaupalSocialState.peerStatuses[pe] = "connected";
      createOrGetPerfectPeer(callDoc.id, pe, pt.name || pe, pt.sessionId || "", false, false);
    }
  });
  attachMediaStreamsToStage();
  syncPersistentCallStageDOM();
}

async function acceptIncomingCall(audioOnlyAnswer) {
  var callDoc = chaupalSocialState.incomingCallDoc;
  hideIncomingCallOverlay();
  if (!callDoc || !db) return;
  chaupalSocialState.incomingCallDoc = null;
  try {
    var meObjA = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEmA = normConfEmail((meObjA && meObjA.email) || (state.currentUser && state.currentUser.email) || "");
    if (myEmA && typeof window.kcSendFreePush === "function") {
      window.kcSendFreePush({ type: "call_answered", roomId: callDoc.id || "", targetEmails: [myEmA] });
    }
  } catch (e) {}
  await rejoinActiveRoomSession(callDoc, !!audioOnlyAnswer);
}

function declineIncomingCall(isMissedTimeout) {
  var callDoc = chaupalSocialState.incomingCallDoc;
  hideIncomingCallOverlay();
  chaupalSocialState.incomingCallDoc = null;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (callDoc && callDoc.id && typeof window.kcMarkCallRoomDismissed === "function") {
    window.kcMarkCallRoomDismissed(callDoc.id);
  }
  if (callDoc && db && me) {
    kcWriteAtomicPeerState(callDoc.id, me, { status: isMissedTimeout ? "missed" : "declined" });
    var parts = kcExtractParticipantsFromRoomDoc(callDoc);
    if (parts.length <= 2) {
      db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(callDoc.id).set({
        status: isMissedTimeout ? "ended" : "declined",
        endedReason: isMissedTimeout ? "missed" : "declined",
        endedAt: Date.now()
      }, { merge: true }).catch(function() {});
    }
    if (typeof window.kcSendFreePush === "function") {
      window.kcSendFreePush({ type: "call_cancelled", roomId: callDoc.id || "", targetEmails: [me] });
    }
    if (isMissedTimeout) {
      var cNm = callDoc.callerName || callDoc.callerEmail || "काव्य चौपाल सदस्य";
      var cEm = normConfEmail(callDoc.callerEmail || "");
      var kLbl = (callDoc.callType === "video") ? "वीडियो" : "ऑडियो";
      pushNotification("📵 मिस्ड " + kLbl + " कॉल: " + cNm, "वापस कॉल या संदेश भेजने के लिए टैप करें।", "missed_call", cEm, me);
    }
  }
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
}

async function leaveActiveCallSelf() {
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (cs && cs.roomId && db && me) {
    await kcWriteAtomicPeerState(cs.roomId, me, { status: "left" });
  }
  stopChaupalCallSession(true);
  showToast("आप कॉल से बाहर आ गए हैं");
}

function rejoinConferenceCall(roomId) {
  var doc = chaupalSocialState.ongoingConferenceDoc;
  if (doc && (!roomId || doc.id === roomId)) {
    rejoinActiveRoomSession(doc, false);
  } else if (roomId && db) {
    db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId).get().then(function(s) {
      if (s && s.exists) rejoinActiveRoomSession(Object.assign({ id: s.id }, s.data() || {}), false);
    }).catch(function() {});
  }
}

function rejoinLastCallRoom() {
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var rid = getPersistedActiveCallRoomId(me);
  if (rid) rejoinConferenceCall(rid);
  else showToast("कोई पिछला सक्रिय कॉल रूम नहीं मिला");
}

async function inviteMemberToActiveCall(peerEmail, peerName) {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) { showToast("अभी कोई सक्रिय कॉल नहीं चल रही है"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var tEm = normConfEmail(peerEmail);
  var tNm = (peerName || tEm || "सदस्य").trim();
  if (!tEm || tEm === myEm) { showToast("कृपया वैध सदस्य चुनें"); return; }
  chaupalSocialState.peerStatuses[tEm] = "ringing";
  await kcWriteAtomicPeerState(cs.roomId, tEm, {
    email: tEm, name: tNm, status: "ringing", sessionId: "", audioMuted: false, videoMuted: (cs.type === "audio"), handRaised: false
  });
  if (typeof window.kcSendFreePush === "function") {
    var inviterNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
    var invTargets = [tEm];
    if (tNm && window.state && Array.isArray(state.poets)) {
      state.poets.forEach(function(p) {
        if (p && p.ownerEmail && String(p.name || "").trim() === tNm) {
          var pe = String(p.ownerEmail).trim().toLowerCase();
          if (pe && invTargets.indexOf(pe) === -1) invTargets.push(pe);
        }
      });
    }
    window.kcSendFreePush({
      type: "incoming_call",
      roomId: cs.roomId,
      callerName: inviterNm,
      callerEmail: myEm,
      callType: cs.type || "audio",
      targetEmails: invTargets
    });
  }
  syncPersistentCallStageDOM();
  showToast("📨 " + tNm + " के फ़ोन पर कॉल आमंत्रण भेजा गया...");
}

window.kcFilterSelectOptionsInPlace = function(selId, rawQ) {
  var sel = document.getElementById(selId);
  if (!sel) return;
  var q = String(rawQ || "").trim();
  var firstMatch = -1;
  for (var i = 0; i < sel.options.length; i++) {
    var opt = sel.options[i];
    if (!opt.value) { opt.hidden = false; opt.disabled = false; continue; }
    var hay = (opt.textContent || "") + " " + (opt.value || "");
    var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
    opt.hidden = !ok;
    opt.disabled = !ok;
    if (ok && firstMatch === -1) firstMatch = i;
  }
  if (q && firstMatch !== -1) sel.selectedIndex = firstMatch;
};

function inviteSelectedMemberFromDropdown() {
  var sel = document.getElementById("active-call-invite-select");
  if (!sel || !sel.value) { showToast("कृपया सूची से सदस्य चुनें"); return; }
  var em = normConfEmail(sel.value);
  var nm = (sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].getAttribute("data-name")) || em;
  inviteMemberToActiveCall(em, nm);
}

async function removeMemberFromActiveCall(peerEmail, peerName) {
  var cs = chaupalSocialState.activeCallSession;
  var tEm = normConfEmail(peerEmail);
  if (!cs || !cs.roomId || !tEm) return;
  closeSinglePeerConnection(tEm);
  delete chaupalSocialState.peerStatuses[tEm];
  await kcWriteAtomicPeerState(cs.roomId, tEm, { status: "removed" });
  syncPersistentCallStageDOM();
  showToast((peerName || tEm) + " को कॉल से हटाया गया");
}

function toggleCallAudioMute() {
  isAudioMuted = !isAudioMuted;
  if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });
  kcSync1to1BareSpeakerGuard();
  var cs = chaupalSocialState.activeCallSession;
  var hasLiveAudM = !!(localMediaStream && localMediaStream.getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
  if (!isAudioMuted && !hasLiveAudM && cs && cs.roomId) {
    setupLocalMedia(cs.type || chaupalSocialState.callType || "audio", chaupalSocialState.cameraFacingMode || "user").then(function() {
      if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });
      if (typeof window.kcSyncCallRecMuteNow === "function") window.kcSyncCallRecMuteNow();
    }).catch(function() {});
  }
  if (typeof window.kcSyncCallRecMuteNow === "function") window.kcSyncCallRecMuteNow();
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { audioMuted: isAudioMuted });
  syncPersistentCallStageDOM();
  showToast(isAudioMuted ? "🔇 माइक म्यूट" : "🎙️ माइक चालू");
}

async function toggleCallVideoMute() {
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  isVideoMuted = !isVideoMuted;
  var hasLiveVidM = !!(localMediaStream && localMediaStream.getVideoTracks().some(function(t) { return t && t.readyState === "live"; }));
  if (!isVideoMuted && !hasLiveVidM) {
    await setupLocalMedia("video", chaupalSocialState.cameraFacingMode || "user");
  } else if (localMediaStream) {
    localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = !isVideoMuted; });
  }
  if (!isVideoMuted && localMediaStream) {
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pcV = chaupalSocialState.peerConnections[pe];
      if (pcV && pcV.signalingState !== "closed") attachAllLocalTracksToPeer(pcV, pe);
    });
  }
  if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: isVideoMuted });
  syncPersistentCallStageDOM();
  attachMediaStreamsToStage();
  showToast(isVideoMuted ? "📷 वीडियो बंद" : "📷 वीडियो चालू");
}

function stopChaupalCallSession(skipRemoteUpdate, endReason) {
  if (_kcOutgoingRingTimeout) { clearTimeout(_kcOutgoingRingTimeout); _kcOutgoingRingTimeout = null; }
  stopRingtoneSynth();
  stopOutgoingRingbackSynth();
  stopCallTimer();
  stopCallHealthWatchdog();
  kcExitNativeCallAudio();
  kcReleaseCallWakeLock();
  hideIncomingCallOverlay();

  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myNmS = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || (me ? me.split("@")[0] : "सदस्य");
  persistActiveCallRoomId("", me);
  if (cs && cs.roomId && typeof window.kcMarkCallRoomDismissed === "function") {
    window.kcMarkCallRoomDismissed(cs.roomId);
  }

  if (!skipRemoteUpdate && cs && cs.roomId && db) {
    var roomRef = getConfRoomRef(cs.roomId);
    if (roomRef) {
      var parts = cs.participants || [];
      var activeOthers = parts.filter(function(p) {
        var pe = normConfEmail(p && p.email);
        return pe && pe !== me && (p.status === "connected" || p.status === "accepted" || p.status === "ringing");
      });
      var unansweredRinging = parts.filter(function(p) {
        var pe = normConfEmail(p && p.email);
        return pe && pe !== me && (p.status === "ringing" || chaupalSocialState.peerStatuses[pe] === "ringing");
      });
      if (activeOthers.length <= 1 || kcIsHostOrAdminForActiveCall()) {
        if (typeof window.kcSendFreePush === "function") {
          var endTargets = parts.map(function(p) { return normConfEmail(p && p.email); }).filter(function(em) { return em && em !== me; });
          if (endTargets.length) {
            window.kcSendFreePush({ type: "call_ended", roomId: cs.roomId, targetEmails: endTargets });
          }
        }
        var hadMissed = (unansweredRinging.length > 0 && (cs.isCaller || endReason === "missed"));
        roomRef.set({
          status: "ended",
          endedReason: hadMissed ? "missed" : (endReason || "hangup"),
          endedAt: Date.now()
        }, { merge: true }).catch(function() {});
        if (hadMissed && me) {
          var callKindHi = (cs.type === "video") ? "वीडियो" : "ऑडियो";
          unansweredRinging.forEach(function(up) {
            var uEm = normConfEmail(up && up.email);
            if (uEm && uEm !== me) {
              pushNotification(
                "📵 मिस्ड " + callKindHi + " कॉल: " + myNmS,
                myNmS + " ने आपको " + callKindHi + " कॉल किया था — वापस कॉल/चैट के लिए टैप करें।",
                "missed_call",
                me,
                uEm
              );
            }
          });
        }
      } else if (me) {
        kcWriteAtomicPeerState(cs.roomId, me, { status: "left" });
      }
    }
  }

  Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) { closeSinglePeerConnection(pe); });
  chaupalSocialState.peerConnections = {};
  chaupalSocialState.peerMeta = {};
  chaupalSocialState.pairUnsubs = {};
  chaupalSocialState.remoteStreams = {};
  chaupalSocialState.peerStatuses = {};
  chaupalSocialState.peerNetStats = {};
  chaupalSocialState.peerSpeaking = {};
  chaupalSocialState.sharedPoemData = null;
  chaupalSocialState.callChatMsgs = [];
  chaupalSocialState.unreadCallChat = 0;
  chaupalSocialState.isScreenSharing = false;
  chaupalSocialState.isHandRaised = false;
  chaupalSocialState.isInviteDrawerOpen = false;
  chaupalSocialState.isChatDrawerOpen = false;
  chaupalSocialState.isStageDrawerOpen = false;
  chaupalSocialState.spotlightPeerKey = "";
  chaupalSocialState.activeSpeakerTileKey = "";
  chaupalSocialState.autoplayBlocked = false;

  if (calleeCandidatesUnsub) { try { calleeCandidatesUnsub(); } catch (e) {} calleeCandidatesUnsub = null; }
  if (callChatUnsub) { try { callChatUnsub(); } catch (e) {} callChatUnsub = null; }
  if (callReactUnsub) { try { callReactUnsub(); } catch (e) {} callReactUnsub = null; }
  if (callSignalingUnsub) { try { callSignalingUnsub(); } catch (e) {} callSignalingUnsub = null; }
  if (callerCandidatesUnsub) { try { callerCandidatesUnsub(); } catch (e) {} callerCandidatesUnsub = null; }
  if (incomingCallsUnsub && !skipRemoteUpdate) { /* keep listener alive */ }

  if (localMediaStream) {
    try { localMediaStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
    localMediaStream = null;
  }
  if (localScreenStream) {
    try { localScreenStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
    localScreenStream = null;
  }
  remoteMediaStream = null;
  rtcPeerConn = null;
  isAudioMuted = false;
  isVideoMuted = false;
  chaupalSocialState.activeCallSession = null;

  syncPersistentCallStageDOM();
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
}

window.addEventListener("pagehide", function() {
  try {
    var cs = chaupalSocialState && chaupalSocialState.activeCallSession;
    if (!cs || !cs.roomId || !cs.isCaller || cs.status !== "ringing") return;
    if (db) getConfRoomRef(cs.roomId).set({ status: "ended", endedReason: "aborted", endedAt: Date.now() }, { merge: true }).catch(function() {});
    var me = normConfEmail((state.currentUser && state.currentUser.email) || "");
    var targets = (cs.participants || []).map(function(p) { return normConfEmail(p && p.email); }).filter(function(e) { return e && e !== me; });
    if (targets.length && navigator.sendBeacon) {
      var wUrl = ((state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
      navigator.sendBeacon(wUrl, new Blob([JSON.stringify({ type: "call_ended", roomId: cs.roomId, targetEmails: targets })], { type: "application/json" }));
    }
  } catch (ePh) {}
});

function renderActiveCallStageHTML() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs) return "";
  return "<div class=\"call-stage-card\">" +
    "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px;\">" +
      "<div><span class=\"live-pill-badge\"><span class=\"live-dot-anim\"></span>कॉल सक्रिय</span>" +
      "<strong style=\"margin-left:8px; color:#F7DC8B; font-family:'Yatra One',serif;\">" + esc(cs.target || "काव्य चौपाल कॉल") + "</strong></div>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"toggleCallFullScreenMode()\">⛶ खोलें</button>" +
    "</div>" +
  "</div>";
}

function toggleSocialLiveBroadcast(activeFlag) {
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!me || !db) return;
  var plat = (document.getElementById("social-live-platform") && document.getElementById("social-live-platform").value) || chaupalSocialState.livePlatform || "YouTube Live";
  var skey = (document.getElementById("social-live-key") && document.getElementById("social-live-key").value) || chaupalSocialState.liveStreamKey || "";
  var isAct = (typeof activeFlag === "boolean") ? activeFlag : !chaupalSocialState.isLiveActive;
  chaupalSocialState.livePlatform = plat;
  chaupalSocialState.liveStreamKey = skey;
  try { if (skey) localStorage.setItem("kc_local_stream_key_v1", skey); } catch (e) {}
  chaupalSocialState.isLiveActive = isAct;
  // [SECURITY FIX] NEVER write private YouTube/Facebook streamKey into public Firestore!
  db.collection(ROOT_COL).doc("live_broadcast").set({
    active: isAct,
    platform: plat,
    hostEmail: me,
    hostName: (meObj && meObj.name) || me,
    updatedAt: Date.now()
  }, { merge: true }).catch(function() {});
  showToast(isAct ? "🔴 सजीव प्रसारण प्रारंभ!" : "सजीव प्रसारण बंद");
}

function ensureChaupalSocialCollections() {
  if (!Array.isArray(state.socialChats)) state.socialChats = [];
  if (!Array.isArray(state.socialGroups)) state.socialGroups = [];
  if (!Array.isArray(state.socialCallRequests)) state.socialCallRequests = [];
  if (!Array.isArray(state.socialPermissions)) state.socialPermissions = [];
  if (!Array.isArray(state.socialUsers)) state.socialUsers = [];
}

function getMySocialPermissionConfig(myEmail) {
  var me = normConfEmail(myEmail);
  var found = (state.socialPermissions || []).find(function(p) { return normConfEmail(p.ownerEmail) === me; });
  if (found) {
    return Object.assign({ mode: "open", allowGroupAuto: false, allowChat: true, allowCall: true, approvedEmails: [] }, found);
  }
  return { ownerEmail: me, mode: "open", allowGroupAuto: false, allowChat: true, allowCall: true, approvedEmails: [] };
}

function saveMySocialPermissionConfig(cfgOrMode, allowGroupAuto) {
  var cfg = null;
  var fromUiBtn = false;
  if (typeof cfgOrMode === "string") {
    fromUiBtn = true;
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
    if (!myEm) { showToast("कृपया पहले लॉगिन करें"); return; }
    var prev = getMySocialPermissionConfig(myEm);
    cfg = Object.assign({}, prev, {
      ownerEmail: myEm,
      mode: (cfgOrMode === "request") ? "request" : "open",
      allowGroupAuto: !!allowGroupAuto,
      allowChat: true,
      allowCall: true
    });
  } else if (cfgOrMode && typeof cfgOrMode === "object") {
    cfg = cfgOrMode;
  }
  if (!cfg || !cfg.ownerEmail) return;
  var em = normConfEmail(cfg.ownerEmail);
  var prevExisting = getMySocialPermissionConfig(em);
  var id = "perm_" + safeConfPeerKey(em);
  var docObj = {
    id: id,
    ownerEmail: em,
    mode: cfg.mode || prevExisting.mode || "open",
    allowGroupAuto: (typeof cfg.allowGroupAuto === "boolean") ? cfg.allowGroupAuto : !!prevExisting.allowGroupAuto,
    allowChat: cfg.allowChat !== false,
    allowCall: cfg.allowCall !== false,
    approvedEmails: Array.isArray(cfg.approvedEmails) ? cfg.approvedEmails.map(normConfEmail).filter(Boolean) : (prevExisting.approvedEmails || []),
    updatedAt: Date.now()
  };
  var idx = (state.socialPermissions || []).findIndex(function(p) { return normConfEmail(p.ownerEmail) === em; });
  if (idx >= 0) state.socialPermissions[idx] = docObj;
  else state.socialPermissions.push(docObj);
  cloudSaveDoc("social_permissions", id, docObj);
  if (fromUiBtn) {
    showToast("🔒 अनुमति सेटिंग सहेजी गई ✓");
    if (typeof renderChaupalSocial === "function") renderChaupalSocial();
  }
}

function isPeerApprovedByTarget(targetEmail, peerEmail) {
  var tEm = normConfEmail(targetEmail);
  var pEm = normConfEmail(peerEmail);
  if (!tEm || !pEm || tEm === pEm) return true;
  if (isMasterAdminEmail(pEm) || isMasterAdminEmail(tEm)) return true;
  var cfg = getMySocialPermissionConfig(tEm);
  if (cfg.mode !== "request") return true;
  if (Array.isArray(cfg.approvedEmails) && cfg.approvedEmails.indexOf(pEm) !== -1) return true;
  var hasReq = (state.socialCallRequests || []).some(function(r) {
    return normConfEmail(r.targetEmail) === tEm && normConfEmail(r.requesterEmail) === pEm && r.status === "approved";
  });
  return !!hasReq;
}

function requestChatOrCallPermission(targetEmail, targetName, reqType) {
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var tEm = normConfEmail(targetEmail);
  if (!tEm || tEm === myEm) return;

  var reqId = "req_" + safeConfPeerKey(myEm) + "__" + safeConfPeerKey(tEm);
  var reqDoc = {
    id: reqId,
    requesterEmail: myEm,
    requesterName: myNm,
    targetEmail: tEm,
    targetName: (targetName || tEm).trim(),
    reqType: reqType || "both",
    status: "pending",
    createdAt: Date.now()
  };
  var idx = (state.socialCallRequests || []).findIndex(function(r) { return r.id === reqId; });
  if (idx >= 0) state.socialCallRequests[idx] = reqDoc;
  else state.socialCallRequests.push(reqDoc);
  cloudSaveDoc("social_call_requests", reqId, reqDoc);
  if (typeof pushNotification === "function") {
    pushNotification("📞 संवाद/कॉल अनुमति अनुरोध", myNm + " (" + myEm + ") ने आपसे चैट/कॉल की अनुमति मांगी है।", "info", "", tEm);
  }
  showToast("📨 अनुमति अनुरोध भेजा गया");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function respondToCallRequest(reqId, approveFlag) {
  var r = (state.socialCallRequests || []).find(function(x) { return x.id === reqId; });
  if (!r) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (normConfEmail(r.targetEmail) !== myEm && !isMasterAdminEmail(myEm)) return;

  r.status = approveFlag ? "approved" : "declined";
  r.respondedAt = Date.now();
  cloudSaveDoc("social_call_requests", r.id, r);

  if (approveFlag && myEm) {
    var cfg = getMySocialPermissionConfig(myEm);
    var list = Array.isArray(cfg.approvedEmails) ? cfg.approvedEmails.slice() : [];
    var reqEm = normConfEmail(r.requesterEmail);
    if (reqEm && list.indexOf(reqEm) === -1) list.push(reqEm);
    saveMySocialPermissionConfig({
      ownerEmail: myEm,
      allowChat: cfg.allowChat !== false,
      allowCall: cfg.allowCall !== false,
      approvedEmails: list
    });
  }
  if (typeof pushNotification === "function") {
    pushNotification(
      approveFlag ? "✅ कॉल/चैट अनुमति स्वीकृत" : "❌ अनुरोध अस्वीकृत",
      (myEm) + " ने आपका अनुरोध " + (approveFlag ? "स्वीकार कर लिया है।" : "अस्वीकार किया है।"),
      "info", "", r.requesterEmail
    );
  }
  showToast(approveFlag ? "अनुमति स्वीकृत ✓" : "अनुरोध अस्वीकृत");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function sendSocialDirectChat() {
  var inp = document.getElementById("social-chat-input") || document.getElementById("social-dm-input");
  var txt = inp ? inp.value.trim() : "";
  if (!txt) return;
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var tEm = normConfEmail(chaupalSocialState.selectedPeerEmail);
  if (!tEm) { showToast("कृपया पहले कोई सदस्य चुनें"); return; }
  if (!isPeerApprovedByTarget(tEm, myEm) && !isPeerApprovedByTarget(myEm, tEm)) {
    showToast("पहले इस सदस्य से चैट की अनुमति लें");
    return;
  }
  var id = "dm_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var docObj = {
    id: id,
    fromEmail: myEm,
    fromName: myNm,
    toEmail: tEm,
    text: txt,
    createdAt: Date.now()
  };
  state.socialChats.push(docObj);
  cloudSaveDoc("social_chats", id, docObj);
  if (typeof window.kcSendFreePush === "function" && tEm && tEm !== myEm) {
    window.kcSendFreePush({
      type: "social_chat",
      targetEmails: [tEm],
      title: "💬 " + myNm,
      body: txt.slice(0, 140),
      targetId: myEm,
      excludeEmail: myEm
    });
  }
  if (inp) inp.value = "";
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function createSocialGroup() {
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var nameEl = document.getElementById("soc-grp-name") || document.getElementById("social-new-group-name");
  var topicEl = document.getElementById("soc-grp-topic");
  var gName = nameEl ? nameEl.value.trim() : "";
  var gTopic = topicEl ? topicEl.value.trim() : "";
  if (!gName) { showToast("कृपया ग्रुप का नाम लिखें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var gid = "grp_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var grpDoc = {
    id: gid,
    name: gName,
    topic: gTopic,
    ownerEmail: myEm,
    ownerName: myNm,
    members: [myEm],
    invitedEmails: [],
    messages: [],
    createdAt: Date.now()
  };
  state.socialGroups.unshift(grpDoc);
  chaupalSocialState.selectedGroupId = gid;
  cloudSaveDoc("social_groups", gid, grpDoc);
  if (nameEl) nameEl.value = "";
  if (topicEl) topicEl.value = "";
  showToast("👥 ग्रुप “" + gName + "” तैयार हुआ ✓");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function inviteMemberToSocialGroup(groupId, targetEmail) {
  var targetGid = groupId || (chaupalSocialState && chaupalSocialState.selectedGroupId) || "";
  var g = (state.socialGroups || []).find(function(x) { return x.id === targetGid; });
  var selEl = document.getElementById("soc-grp-invite-sel");
  var tEm = normConfEmail(targetEmail || (selEl ? selEl.value : ""));
  if (!g) { showToast("कृपया पहले कोई ग्रुप चुनें"); return; }
  if (!tEm) { showToast("कृपया सूची से कोई सदस्य चुनें"); return; }
  var inv = Array.isArray(g.invitedEmails) ? g.invitedEmails.slice() : [];
  var mems = Array.isArray(g.members) ? g.members.slice() : [];
  if (mems.indexOf(tEm) !== -1) { showToast("यह सदस्य पहले से ग्रुप में हैं"); return; }
  var tCfg = getMySocialPermissionConfig(tEm);
  if (tCfg && tCfg.allowGroupAuto) {
    mems.push(tEm);
    g.members = mems;
    g.invitedEmails = inv.filter(function(e) { return normConfEmail(e) !== tEm; });
  } else {
    if (inv.indexOf(tEm) === -1) inv.push(tEm);
    g.invitedEmails = inv;
  }
  cloudSaveDoc("social_groups", g.id, g);
  if (typeof pushNotification === "function") {
    pushNotification(
      (tCfg && tCfg.allowGroupAuto) ? "👥 ग्रुप में जोड़ा गया" : "👥 ग्रुप आमंत्रण",
      (g.ownerName || g.ownerEmail) + " ने आपको ग्रुप “" + g.name + "” में आमंत्रित किया है।",
      "info", "", tEm
    );
  }
  if (selEl) selEl.value = "";
  showToast((tCfg && tCfg.allowGroupAuto) ? "सदस्य ग्रुप में जुड़ गए ✓" : "आमंत्रण भेजा गया ✓");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function respondToGroupInvite(groupId, acceptFlag) {
  var g = (state.socialGroups || []).find(function(x) { return x.id === groupId; });
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!g || !myEm) return;
  g.invitedEmails = (g.invitedEmails || []).filter(function(e) { return normConfEmail(e) !== myEm; });
  var mems = Array.isArray(g.members) ? g.members.slice() : [];
  if (acceptFlag && mems.indexOf(myEm) === -1) mems.push(myEm);
  g.members = mems;
  cloudSaveDoc("social_groups", g.id, g);
  showToast(acceptFlag ? "ग्रुप में जुड़ गए ✓" : "आमंत्रण अस्वीकृत");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function sendSocialGroupMessage(groupId) {
  var targetGid = groupId || (chaupalSocialState && chaupalSocialState.selectedGroupId) || "";
  var g = (state.socialGroups || []).find(function(x) { return x.id === targetGid; });
  var inp = document.getElementById("soc-grp-msg-in") || document.getElementById("social-grp-msg-input");
  var txt = inp ? inp.value.trim() : "";
  if (!g || !txt) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var msgs = Array.isArray(g.messages) ? g.messages.slice() : [];
  msgs.push({ id: "gm_" + Date.now(), fromEmail: myEm, fromName: myNm, text: txt, createdAt: Date.now() });
  g.messages = msgs;
  cloudSaveDoc("social_groups", g.id, g);
  if (typeof window.kcSendFreePush === "function" && Array.isArray(g.members)) {
    var grpTargets = g.members.map(function(m) { return normConfEmail(m); }).filter(function(em) { return em && em !== myEm; });
    if (grpTargets.length) {
      window.kcSendFreePush({
        type: "social_chat",
        targetEmails: grpTargets,
        title: "💬 " + (g.name || "चौपाल ग्रुप") + " — " + myNm,
        body: txt.slice(0, 140),
        targetId: g.id,
        excludeEmail: myEm
      });
    }
  }
  if (inp) inp.value = "";
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function openChaupalSocial(subTabOverride) {
  if (subTabOverride) chaupalSocialState.subTab = subTabOverride;
  if (typeof switchTab === "function") switchTab("social");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function renderChaupalSocial() {
  var box = document.getElementById("chaupal-social-body");
  if (!box) return;
  ensureChaupalSocialCollections();
  var me = getCurrentMemberIdentity();
  if (!me) {
    box.innerHTML =
      "<div class=\"auth-gate-box\" style=\"text-align:center;\">" +
        "<div style=\"font-size:44px; margin-bottom:6px;\">🎙️</div>" +
        "<h2 class=\"font-royal\" style=\"font-size:24px; color:var(--primary); margin:0 0 6px;\">चौपाल सोशल — चैट, ग्रुप व कॉल</h2>" +
        "<p class=\"font-literary\" style=\"font-size:14px; color:var(--text-muted); margin:0 0 14px;\">तुरंत लाइव 1-ऑन-1 व ग्रुप चैट, असीमित-सदस्य ऑडियो/वीडियो कॉन्फ्रेंस कॉल, कमज़ोर नेटवर्क अनुकूल मोड और कॉन्फ्रेंस लाइव के लिए लॉगिन करें।</p>" +
        "<button class=\"google-auth-btn\" style=\"max-width:340px; margin:0 auto 10px;\" onclick=\"signInWithGoogle(\'poet\')\"><span>🔐</span><span>ईमेल व पासवर्ड से लॉगिन करें</span></button>" +
        "<div><button class=\"action-btn primary\" onclick=\"openSubmitModal(\'poet\')\">ईमेल से लॉगिन करें →</button></div>" +
      "</div>";
    return;
  }

  var members = getAllCallableMembers(me.email);
  if (!chaupalSocialState.selectedPeerEmail && members.length) {
    chaupalSocialState.selectedPeerEmail = (members[0].email || "").toLowerCase().trim();
  }
  var activePeerEm = (chaupalSocialState.selectedPeerEmail || "").toLowerCase().trim();
  var activePeerObj = members.find(function(pt) { return (pt.email || "").toLowerCase().trim() === activePeerEm; }) || null;
  var approvedPeer = true;
  if (chaupalSocialState.activeCallSession && Array.isArray(chaupalSocialState.activeCallSession.participants)) {
    var hasRemoteConn = chaupalSocialState.activeCallSession.participants.some(function(ptx) {
      var pe = (ptx.email || "").toLowerCase().trim();
      return pe && pe !== me.email && (ptx.status === "connected" || ptx.status === "accepted");
    });
    if (hasRemoteConn) {
      chaupalSocialState.activeCallSession.status = "connected";
      stopRingtoneSynth();
    }
  }

  var incomingReqs = state.socialCallRequests.filter(function(r) {
    return (r.toEmail || "").toLowerCase().trim() === me.email && r.status === "pending";
  });
  var myInvites = state.socialGroups.filter(function(g) {
    return Array.isArray(g.invites) && g.invites.some(function(e) { return (e || "").toLowerCase().trim() === me.email; });
  });
  var myGroups = state.socialGroups.filter(function(g) {
    return !g.members || !g.members.length || g.members.indexOf(me.email) !== -1 || g.ownerEmail === me.email;
  });
  var curGroup = myGroups.find(function(g) { return g.id === chaupalSocialState.selectedGroupId; }) || myGroups[0] || null;
  if (curGroup) chaupalSocialState.selectedGroupId = curGroup.id;

  var permCfg = getMySocialPermissionConfig();
  var netLabel = chaupalSocialState.networkMode === "uhd"
    ? "✨ Ultra HD (तेज़ वाई-फ़ाई / 5G)"
    : (chaupalSocialState.networkMode === "low_data" ? "📶 पुअर नेटवर्क ऑडियो-स्मूद (कम डेटा)" : "⚡ ऑटो-अडैप्टिव (नेटवर्क अनुसार स्वयं समायोजित)");

  var incomingBannerHtml = "";
  if (chaupalSocialState.incomingCallDoc) {
    var incD = chaupalSocialState.incomingCallDoc;
    incomingBannerHtml =
      "<div class=\"call-stage-card\" style=\"border-color:#4ADE80; background:linear-gradient(155deg, #14532D 0%, #052E16 100%);\">" +
        "<div style=\"font-size:12px; color:#86EFAC; font-weight:700;\">📞 आने वाली " + (incD.callType === "audio" ? "ऑडियो कॉल" : "वीडियो कॉल") + "</div>" +
        "<h4 class=\"font-royal\" style=\"font-size:20px; color:#FFFDF7; margin:6px 0 8px;\">" + esc(incD.callerName || incD.callerEmail || "रचनाकार") + " आपसे जुड़ना चाहते हैं</h4>" +
        "<div style=\"display:flex; gap:10px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"btn-approve\" onclick=\"acceptIncomingCall()\">✅ कॉल स्वीकार करें</button>" +
          "<button type=\"button\" class=\"btn-reject\" onclick=\"declineIncomingCall()\">❌ अस्वीकार करें</button>" +
        "</div>" +
      "</div>";
  }

  var subNavHtml =
    "<div class=\"social-subnav\">" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "chat" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'chat\'; renderChaupalSocial()\">💬 सीधा चैट (सबके लिए लाइव)</button>" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "groups" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'groups\'; renderChaupalSocial()\">👥 ग्रुप व निमंत्रण (" + myInvites.length + ")</button>" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "call" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'call\'; renderChaupalSocial()\">🎥 कॉन्फ्रेंस कॉल (असीमित)</button>" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "privacy" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'privacy\'; renderChaupalSocial()\">🔒 मेरी अनुमतियाँ</button>" +
    "</div>";

  var callStageHtml = chaupalSocialState.activeCallSession
    ? renderActiveCallStageHTML(chaupalSocialState.activeCallSession)
    : "";

  var paneHtml = "";
  if (chaupalSocialState.subTab === "chat") {
    var reqBoxes = incomingReqs.length ? ("<div class=\"form-box\" style=\"border-color:var(--gold);\"><h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">🔔 प्राप्त कॉल / चैट अनुमति अनुरोध</h4>" + incomingReqs.map(function(r) {
      return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(r.fromName || r.fromEmail) + "</div><div class=\"admin-item-sub\">" + esc(r.callType === "audio" ? "ऑडियो कॉल व चैट अनुरोध" : "वीडियो कॉल व चैट अनुरोध") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"btn-approve\" onclick=\"respondToCallRequest(dec(\'" + arg(r.id) + "\'), true)\">✅ अनुमति दें</button><button type=\"button\" class=\"btn-reject\" onclick=\"respondToCallRequest(dec(\'" + arg(r.id) + "\'), false)\">✕ मना करें</button></div></div>";
    }).join("") + "</div>") : "";

    var _blkSoc = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var threadMsgs = state.socialChats.filter(function(m) {
      if (m.scope !== "dm") return false;
      if (_blkSoc.length && m && ((m.senderName && _blkSoc.indexOf(String(m.senderName).trim()) !== -1) || (m.senderEmail && _blkSoc.indexOf(String(m.senderEmail).trim()) !== -1))) return false;
      if (!activePeerEm && isMasterAdminEmail(me.email)) return (m.senderEmail || "").toLowerCase().trim() === me.email;
      if (!activePeerEm) return false;
      var sEm = (m.senderEmail || "").toLowerCase().trim();
      var rEm = (m.receiverEmail || "").toLowerCase().trim();
      return (sEm === me.email && rEm === activePeerEm) || (sEm === activePeerEm && rEm === me.email);
    });

    window.kcFilterSocialChatMembersInPlace = function(val) {
      chaupalSocialState.chatMemberSearch = String(val || "");
      var q = chaupalSocialState.chatMemberSearch.trim();
      var listEl = document.getElementById("kc-soc-chat-member-list");
      var cntEl = document.getElementById("kc-soc-chat-member-cnt");
      if (!listEl) return;
      var items = listEl.querySelectorAll(".kc-soc-member-row");
      var vis = 0;
      for (var i = 0; i < items.length; i++) {
        var hay = items[i].getAttribute("data-hay") || items[i].textContent || "";
        var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
        items[i].style.display = ok ? "flex" : "none";
        if (ok) vis++;
      }
      if (cntEl) cntEl.textContent = vis + " / " + items.length;
    };
    window.kcPickSocialChatPeer = function(emVal) {
      chaupalSocialState.selectedPeerEmail = String(emVal || "").toLowerCase().trim();
      chaupalSocialState.chatPickerOpen = false;
      renderChaupalSocial();
    };
    window.kcToggleSocialChatPicker = function() {
      chaupalSocialState.chatPickerOpen = !chaupalSocialState.chatPickerOpen;
      renderChaupalSocial();
    };
    var chatQ = String(chaupalSocialState.chatMemberSearch || "");
    var showChatList = !!(chaupalSocialState.chatPickerOpen || !activePeerEm || chatQ.trim());
    var sortedChatMembers = members.slice().sort(function(a, b) {
      var aAct = isPersonCurrentlyActive(a) ? 1 : 0;
      var bAct = isPersonCurrentlyActive(b) ? 1 : 0;
      if (aAct !== bAct) return bAct - aAct;
      return String(a.name || "").localeCompare(String(b.name || ""), "hi");
    });
    var chatMemberPickerHtml =
      "<div style=\"margin-bottom:10px;\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; flex-wrap:wrap;\">" +
          "<label style=\"margin:0; font-size:12.5px; font-weight:800; color:var(--primary);\">💬 सदस्य चुनें (चैट व कॉल • <span id=\"kc-soc-chat-member-cnt\">" + sortedChatMembers.length + "</span>)</label>" +
          (activePeerObj ? ("<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"kcToggleSocialChatPicker()\">" + (showChatList ? "▲ सूची समेटें" : "🔍 दूसरा सदस्य खोजें") + "</button>") : "") +
        "</div>" +
        (activePeerObj && !showChatList
          ? ("<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 11px; border-radius:12px; background:var(--gold-soft); border:1.5px solid var(--gold); margin-bottom:6px;\">" +
              "<div style=\"min-width:0;\"><strong style=\"color:var(--primary); font-size:14px;\">👤 " + esc(activePeerObj.name) + "</strong>" + (activePeerObj.city ? (" <span style=\"font-size:11.5px; color:var(--text-muted);\">• " + esc(activePeerObj.city) + "</span>") : "") + "</div>" +
              "<span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">चयनित</span>" +
            "</div>")
          : ("<div class=\"search-box\" style=\"margin:0 0 7px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" value=\"" + esc(chatQ) + "\" placeholder=\"नाम, शहर या ईमेल से सदस्य तुरंत खोजें…\" oninput=\"kcFilterSocialChatMembersInPlace(this.value)\" /></div>" +
             "<div id=\"kc-soc-chat-member-list\" style=\"display:flex; flex-direction:column; gap:5px; max-height:215px; overflow-y:auto; padding:6px; border-radius:12px; border:1px solid var(--border); background:var(--bg);\">" +
               (sortedChatMembers.length ? sortedChatMembers.map(function(pt) {
                 var pem = (pt.email || pt.ownerEmail || "").toLowerCase().trim();
                 var isSel = (pem === activePeerEm);
                 var isAct = isPersonCurrentlyActive(pt);
                 var hay = (pt.name || "") + " " + (pt.city || "") + " " + pem;
                 return "<div class=\"kc-soc-member-row\" data-hay=\"" + esc(hay) + "\" onclick=\"kcPickSocialChatPeer(dec('" + arg(pem) + "'))\" style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 9px; border-radius:10px; cursor:pointer; background:" + (isSel ? "var(--gold-soft)" : "var(--bg-elevated)") + "; border:1px solid " + (isSel ? "var(--gold)" : "var(--border)") + ";\">" +
                   "<div style=\"min-width:0; flex:1;\">" +
                     "<div style=\"font-size:13px; font-weight:800; color:var(--primary); display:flex; align-items:center; gap:5px;\">" + (isAct ? "<span style=\"width:8px;height:8px;border-radius:50%;background:#16A34A;display:inline-block;flex-shrink:0;\"></span>" : "") + "<span>" + esc(pt.name) + "</span></div>" +
                     (pt.city ? ("<div style=\"font-size:11px; color:var(--text-muted);\">📍 " + esc(pt.city) + "</div>") : "") +
                   "</div>" +
                   "<div style=\"display:flex; gap:4px; flex-shrink:0;\" onclick=\"event.stopPropagation()\">" +
                     "<button type=\"button\" class=\"sm-btn\" style=\"padding:4px 8px; font-size:11.5px;\" onclick=\"kcPickSocialChatPeer(dec('" + arg(pem) + "'))\">💬</button>" +
                     "<button type=\"button\" class=\"sm-btn\" style=\"padding:4px 8px; font-size:11.5px;\" onclick=\"startChaupalCallSession('audio', dec('" + arg(pt.name || pem) + "'), dec('" + arg(pem) + "'), dec('" + arg(pt.name || "") + "'))\">🎙️</button>" +
                     "<button type=\"button\" class=\"sm-btn\" style=\"padding:4px 8px; font-size:11.5px;\" onclick=\"startChaupalCallSession('video', dec('" + arg(pt.name || pem) + "'), dec('" + arg(pem) + "'), dec('" + arg(pt.name || "") + "'))\">🎥</button>" +
                   "</div>" +
                 "</div>";
               }).join("") : "<div style=\"padding:10px; font-size:12.5px; color:var(--text-muted);\">कोई सदस्य उपलब्ध नहीं है।</div>") +
             "</div>")) +
      "</div>";

    paneHtml = reqBoxes +
      "<div class=\"form-box\">" +
        chatMemberPickerHtml +
        ((activePeerEm && approvedPeer) || isMasterAdminEmail(me.email)
          ? ("<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
               "<span class=\"mini-badge\">" + (isMasterAdminEmail(me.email) ? "👑 मुख्य एडमिन सीधी पहुँच" : "✅ अनुमति स्वीकृत") + "</span>" +
               "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startChaupalCallSession(\'audio\', dec(\'" + arg((activePeerObj && activePeerObj.name) || activePeerEm || "सदस्य") + "\'), dec(\'" + arg(activePeerEm) + "\'), dec(\'" + arg((activePeerObj && activePeerObj.name) || "") + "\'))\">🎙️ ऑडियो कॉल</button>" +
               "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startChaupalCallSession(\'video\', dec(\'" + arg((activePeerObj && activePeerObj.name) || activePeerEm || "सदस्य") + "\'), dec(\'" + arg(activePeerEm) + "\'), dec(\'" + arg((activePeerObj && activePeerObj.name) || "") + "\'))\">🎥 वीडियो कॉल</button>" +
             "</div>" +
             "<div class=\"social-thread-box\">" +
               (threadMsgs.length ? threadMsgs.map(function(m) {
                 var mine = (m.senderEmail || "").toLowerCase().trim() === me.email;
                 var _repDmBtn = !mine ? (" <button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट / ब्लॉक\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('social_chat', dec('" + arg(m.id || "") + "'), dec('" + arg((m.text || "").slice(0, 60)) + "'), dec('" + arg(m.senderName || m.senderEmail || "") + "'))\">🚩</button>") : "";
                 return "<div class=\"social-msg-bubble " + (mine ? "mine" : "") + "\"><div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>" + esc(mine ? "आप" : (m.senderName || m.senderEmail)) + " • " + formatTimeHi(m.createdAt) + "</span>" + _repDmBtn + "</div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(m.text) + "</div></div>";
               }).join("") : "<div style=\"text-align:center; color:var(--text-muted); font-size:13px; padding:16px;\">संवाद शुरू करने के लिए पहला संदेश लिखें।</div>") +
             "</div>" +
             "<div style=\"display:flex; gap:8px;\"><input id=\"social-chat-input\" placeholder=\"संदेश लिखें...\" style=\"flex:1; padding:10px 12px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\" onkeydown=\"if(event.key===\'Enter\') sendSocialDirectChat()\" /><button type=\"button\" class=\"action-btn primary\" onclick=\"sendSocialDirectChat()\">भेजें</button></div>")
          : (activePeerEm
              ? ("<div class=\"my-profile-card\" style=\"text-align:center;\"><div style=\"font-weight:700; color:var(--primary); margin-bottom:5px;\">🔒 चैट व कॉल के लिए अनुमति आवश्यक है</div><div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:10px;\">" + esc((activePeerObj && activePeerObj.name) || activePeerEm) + " को चैट व ऑडियो/वीडियो कॉल अनुरोध भेजें। स्वीकृति मिलते ही चैट व कॉल खुल जाएगी।</div><button type=\"button\" class=\"action-btn primary\" onclick=\"requestChatOrCallPermission(dec(\'" + arg(activePeerEm) + "\'), dec(\'" + arg((activePeerObj && activePeerObj.name) || activePeerEm) + "\'), \'video\')\">📩 चैट व कॉल अनुमति अनुरोध भेजें</button></div>")
              : "")) +
      "</div>";
  } else if (chaupalSocialState.subTab === "groups") {
    var invHtml = myInvites.length ? ("<div class=\"form-box\" style=\"border-color:var(--gold);\"><h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">✉️ ग्रुप में जुड़ने के निमंत्रण</h4>" + myInvites.map(function(g) {
      return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(g.name) + "</div><div class=\"admin-item-sub\">" + esc(g.topic || "") + " • आमंत्रक: " + esc(g.ownerName || "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"btn-approve\" onclick=\"respondToGroupInvite(dec(\'" + arg(g.id) + "\'), true)\">✅ जुड़ें</button><button type=\"button\" class=\"btn-reject\" onclick=\"respondToGroupInvite(dec(\'" + arg(g.id) + "\'), false)\">✕ अस्वीकार</button></div></div>";
    }).join("") + "</div>") : "";

    var _blkGrp = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var grpMsgs = curGroup ? state.socialChats.filter(function(m) { return m.scope === "group" && m.groupId === curGroup.id && (!_blkGrp.length || (_blkGrp.indexOf(String(m.senderName || "").trim()) === -1 && _blkGrp.indexOf(String(m.senderEmail || "").trim()) === -1)); }) : [];
    var grpMemberEmails = (curGroup && Array.isArray(curGroup.members) && curGroup.members.length)
      ? curGroup.members.filter(function(e) { return (e || "").toLowerCase().trim() !== me.email; })
      : members.map(function(m) { return m.email; });

    paneHtml = invHtml +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">➕ नया चौपाल ग्रुप बनाएँ</h4>" +
        "<div class=\"two-fields\"><div class=\"field\"><label>ग्रुप का नाम *</label><input id=\"soc-grp-name\" placeholder=\"जैसे: छंद अभ्यास मंडल\" /></div><div class=\"field\"><label>विषय</label><input id=\"soc-grp-topic\" placeholder=\"जैसे: दोहा व गीत कार्यशाला\" /></div></div>" +
        "<button type=\"button\" class=\"action-btn gold\" onclick=\"createSocialGroup()\">✓ ग्रुप बनाएँ</button>" +
      "</div>" +
      "<div class=\"form-box\">" +
        "<div class=\"field\"><label>सक्रिय ग्रुप चुनें</label><select onchange=\"chaupalSocialState.selectedGroupId=this.value; renderChaupalSocial()\">" + myGroups.map(function(g) {
          return "<option value=\"" + esc(g.id) + "\" " + (curGroup && curGroup.id === g.id ? "selected" : "") + ">" + esc(g.name) + "</option>";
        }).join("") + "</select></div>" +
        (curGroup ? (
          "<div class=\"field\"><label>अनुमति द्वारा सदस्य को ग्रुप में आमंत्रित करें</label>" +
            "<div class=\"search-box\" style=\"margin:0 0 6px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"ग्रुप निमंत्रण हेतु सदस्य खोजें…\" oninput=\"kcFilterSelectOptionsInPlace('soc-grp-invite-sel', this.value)\" /></div>" +
            "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\"><select id=\"soc-grp-invite-sel\" style=\"flex:1; min-width:180px; padding:9px; border-radius:10px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\"><option value=\"\">— सदस्य चुनें —</option>" + members.map(function(pt) {
            var pem = (pt.email || pt.ownerEmail || "").toLowerCase().trim();
            return "<option value=\"" + esc(pem) + "\">" + esc(pt.name) + (pt.city ? (" • " + esc(pt.city)) : "") + "</option>";
          }).join("") + "</select><button type=\"button\" class=\"sm-btn\" onclick=\"inviteMemberToSocialGroup()\">📩 निमंत्रण भेजें</button></div></div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startGroupConferenceCall(\'audio\', dec(\'" + arg(curGroup.id) + "\'))\">🎙️ ग्रुप ऑडियो कॉल (" + (grpMemberEmails.length + 1) + ")</button>" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startGroupConferenceCall(\'video\', dec(\'" + arg(curGroup.id) + "\'))\">🎥 ग्रुप वीडियो कॉन्फ्रेंस (" + (grpMemberEmails.length + 1) + ")</button>" +
          "</div>" +
          "<div class=\"social-thread-box\">" +
            (grpMsgs.length ? grpMsgs.map(function(m) {
              var mine = (m.senderEmail || "").toLowerCase().trim() === me.email;
              var _repGrpBtn = !mine ? (" <button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट / ब्लॉक\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('social_chat', dec('" + arg(m.id || "") + "'), dec('" + arg((m.text || "").slice(0, 60)) + "'), dec('" + arg(m.senderName || m.senderEmail || "") + "'))\">🚩</button>") : "";
              return "<div class=\"social-msg-bubble " + (mine ? "mine" : "") + "\"><div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>" + esc(mine ? "आप" : (m.senderName || m.senderEmail)) + " • " + formatTimeHi(m.createdAt) + "</span>" + _repGrpBtn + "</div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(m.text) + "</div></div>";
            }).join("") : "<div style=\"text-align:center; color:var(--text-muted); font-size:13px; padding:16px;\">इस ग्रुप में अभी कोई संदेश नहीं है।</div>") +
          "</div>" +
          "<div style=\"display:flex; gap:8px;\"><input id=\"soc-grp-msg-in\" placeholder=\"ग्रुप में संदेश लिखें...\" style=\"flex:1; padding:10px 12px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\" onkeydown=\"if(event.key===\'Enter\') sendSocialGroupMessage()\" /><button type=\"button\" class=\"action-btn primary\" onclick=\"sendSocialGroupMessage()\">भेजें</button></div>"
        ) : "") +
      "</div>";
  } else if (chaupalSocialState.subTab === "call") {
    if (!Array.isArray(chaupalSocialState.selectedConfEmails)) chaupalSocialState.selectedConfEmails = [];
    if (!chaupalSocialState.selectedConfInit && activePeerEm) {
      chaupalSocialState.selectedConfInit = true;
      if (chaupalSocialState.selectedConfEmails.indexOf(activePeerEm) === -1) {
        chaupalSocialState.selectedConfEmails.push(activePeerEm);
      }
    }
    var validMemberEmails = members.map(function(m) { return (m.email || m.ownerEmail || "").toLowerCase().trim(); }).filter(Boolean);
    chaupalSocialState.selectedConfEmails = chaupalSocialState.selectedConfEmails.filter(function(em) { return validMemberEmails.indexOf(em) !== -1; });
    var selCountNow = chaupalSocialState.selectedConfEmails.length;

    window.kcFilterSocialConfMembersInPlace = function(val) {
      var q = String(val || "").trim();
      var wrap = document.getElementById("kc-soc-conf-cb-list");
      var cnt = document.getElementById("kc-soc-conf-match-cnt");
      if (!wrap) return;
      var rows = wrap.querySelectorAll(".kc-soc-conf-row");
      var vis = 0;
      for (var i = 0; i < rows.length; i++) {
        var hay = rows[i].getAttribute("data-hay") || rows[i].textContent || "";
        var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
        rows[i].style.display = ok ? "flex" : "none";
        if (ok) vis++;
      }
      if (cnt) cnt.textContent = vis + " / " + rows.length;
    };
    var checkboxesHtml = members.length
      ? ("<div class=\"search-box\" style=\"margin:0 0 7px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"कॉन्फ्रेंस हेतु सदस्य का नाम या शहर खोजें…\" oninput=\"kcFilterSocialConfMembersInPlace(this.value)\" /><span id=\"kc-soc-conf-match-cnt\" style=\"font-size:11px; color:var(--text-muted); font-weight:700; padding-right:8px; white-space:nowrap;\">" + members.length + "</span></div>" +
         "<div id=\"kc-soc-conf-cb-list\" style=\"display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto; padding:8px; border-radius:12px; border:1px solid var(--border); background:var(--bg);\">" +
          members.map(function(pt) {
            var pem = (pt.email || pt.ownerEmail || "").toLowerCase().trim();
            var checked = chaupalSocialState.selectedConfEmails.indexOf(pem) !== -1;
            var isActCb = isPersonCurrentlyActive(pt);
            var hayC = (pt.name || "") + " " + (pt.city || "") + " " + pem;
            return "<label class=\"kc-soc-conf-row\" data-hay=\"" + esc(hayC) + "\" style=\"display:flex; align-items:center; gap:8px; cursor:pointer; font-size:13px; color:var(--text); margin:0; padding:3px 2px;\">" +
              "<input type=\"checkbox\" class=\"soc-multi-call-cb\" value=\"" + esc(pem) + "\" data-name=\"" + esc(pt.name || pem) + "\" onchange=\"toggleConfMemberSelection(this.value, this.checked)\" " + (checked ? "checked" : "") + " style=\"width:auto; margin:0;\" />" +
              "<span style=\"display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;\">" + (isActCb ? "<span title=\"सक्रिय\" style=\"width:9px; height:9px; border-radius:50%; background:#2563EB; box-shadow:0 0 7px #2563EB; display:inline-block;\"></span>" : "") + "<strong>" + esc(pt.name) + "</strong>" + (isActCb ? "<span style=\"color:#2563EB; font-size:11px; font-weight:700;\">(सक्रिय)</span>" : "") + (pt.city ? (" • <span style=\"color:var(--text-muted);\">" + esc(pt.city) + "</span>") : "") + "</span>" +
            "</label>";
          }).join("") +
        "</div>")
      : "<div style=\"font-size:12.5px; color:var(--text-muted);\">अन्य लॉगिन सदस्यों के जुड़ते ही वे यहाँ दिखेंगे।</div>";

        var ongoingCardHtml = "";
    if (!chaupalSocialState.activeCallSession && chaupalSocialState.ongoingConferenceDoc && chaupalSocialState.ongoingConferenceDoc.status !== "ended") {
      var oc = chaupalSocialState.ongoingConferenceDoc;
      var ocParts = Array.isArray(oc.participants) ? oc.participants : [];
      var ocConnectedNames = ocParts.filter(function(p) { return p.status === "connected" || p.status === "accepted"; }).map(function(p) { return p.name || p.email; });
      ongoingCardHtml =
        "<div class=\"call-stage-card\" style=\"border-color:#4ADE80; background:linear-gradient(155deg, #1E3A2A 0%, #111D16 100%);\">" +
          "<div style=\"font-size:11.5px; color:#86EFAC; font-weight:700;\">🟢 सक्रिय कॉन्फ्रेंस चल रही है (आप बाहर हैं या दोबारा जुड़ सकते हैं)</div>" +
          "<h4 class=\"font-royal\" style=\"font-size:19px; color:#F7DC8B; margin:6px 0 4px;\">" + esc(oc.targetLabel || "काव्य चौपाल कॉन्फ्रेंस") + "</h4>" +
          "<div style=\"font-size:12.5px; color:#FFF8EA; margin-bottom:10px;\">वर्तमान में जुड़े सदस्य (" + ocConnectedNames.length + "): <strong>" + esc(ocConnectedNames.join(", ") || "सदस्य") + "</strong></div>" +
          "<button type=\"button\" class=\"btn-approve\" style=\"padding:10px 18px; font-size:14px;\" onclick=\"rejoinConferenceCall(dec(\'" + arg(oc.id) + "\'), false)\">🔄 कॉन्फ्रेंस कॉल में दोबारा जुड़ें (Rejoin)</button>" +
        "</div>";
    }

    paneHtml = ongoingCardHtml +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">📞 कॉन्फ्रेंस में किन सदस्यों को जोड़ना है? (2 या कितने भी सदस्य)</h4>" +
        "<div class=\"field\"><label>एक या अधिक सदस्यों पर टिक करें</label>" + checkboxesHtml + "</div>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"selectAllCallMembers(true)\">☑ सभी चुनें</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"selectAllCallMembers(false)\">☐ साफ़ करें</button>" +
        "</div>" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">📶 नेटवर्क क्वालिटी व स्मूद कॉल मोड</h4>" +
        "<div class=\"field\"><select onchange=\"chaupalSocialState.networkMode=this.value; renderChaupalSocial()\">" +
          "<option value=\"auto\" " + (chaupalSocialState.networkMode === "auto" ? "selected" : "") + ">⚡ ऑटो-अडैप्टिव (कमज़ोर नेटवर्क पर स्वतः स्मूद व ऑडियो-फोकस्ड)</option>" +
          "<option value=\"uhd\" " + (chaupalSocialState.networkMode === "uhd" ? "selected" : "") + ">✨ Ultra HD कॉन्फ्रेंस मोड (मज़बूत इंटरनेट हेतु)</option>" +
          "<option value=\"low_data\" " + (chaupalSocialState.networkMode === "low_data" ? "selected" : "") + ">📶 पुअर नेटवर्क ऑडियो-स्मूद मोड (अत्यंत धीमे इंटरनेट हेतु)</option>" +
        "</select></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer; color:var(--text);\"><input type=\"checkbox\" " + (chaupalSocialState.conferenceMode ? "checked" : "") + " onchange=\"chaupalSocialState.conferenceMode=this.checked; renderChaupalSocial()\" style=\"width:auto; margin:0;\" /><span>🏛️ कॉन्फ्रेंस मंच लेआउट (सभी प्रतिभागियों का ग्रिड)</span></label></div>" +
        "<div id=\"kc-conf-selected-summary\" style=\"font-size:12px; font-weight:700; color:var(--primary); margin-bottom:8px;\">✅ चुने गए सदस्य: " + selCountNow + "</div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button type=\"button\" id=\"kc-start-audio-conf-btn\" class=\"action-btn gold\" onclick=\"startMultiPartyCall(\'audio\')\">🎙️ ऑडियो कॉन्फ्रेंस शुरू करें (" + selCountNow + ")</button>" +
          "<button type=\"button\" id=\"kc-start-video-conf-btn\" class=\"action-btn primary\" onclick=\"startMultiPartyCall(\'video\')\">🎥 वीडियो कॉन्फ्रेंस शुरू करें (" + selCountNow + ")</button>" +
        "</div>" +
      "</div>";
  } else {
    paneHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">🔒 मेरी कॉल, चैट व ग्रुप अनुमति सेटिंग्स</h4>" +
        "<div class=\"field\"><label>1-ऑन-1 कॉल व चैट अनुमति नियम</label>" +
          "<select id=\"soc-perm-mode-sel\"><option value=\"open\" " + (permCfg.mode === "open" ? "selected" : "") + ">पंजीकृत सदस्यों से सीधी अनुमति (तुरंत कॉल व चैट)</option><option value=\"request\" " + (permCfg.mode === "request" ? "selected" : "") + ">अनुमति अनुरोध अनिवार्य (सुरक्षित)</option></select>" +
        "</div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer; color:var(--text);\"><input type=\"checkbox\" id=\"soc-perm-grp-cb\" " + (permCfg.allowGroupAuto ? "checked" : "") + " style=\"width:auto; margin:0;\" /><span>ग्रुप निमंत्रण स्वतः स्वीकारें (अन्यथा स्वीकृति/अस्वीकार का विकल्प मिलेगा)</span></label></div>" +
        "<button type=\"button\" class=\"action-btn primary\" onclick=\"saveMySocialPermissionConfig(document.getElementById(\'soc-perm-mode-sel\').value, document.getElementById(\'soc-perm-grp-cb\').checked)\">💾 अनुमति सेटिंग सहेजें</button>" +
      "</div>";
  }

  box.innerHTML =
    incomingBannerHtml +
    "<div class=\"social-hub-hero\">" +
      "<div style=\"font-size:11.5px; color:#F3D47E; letter-spacing:1px;\">🎙️ चौपाल सोशल • असीमित सदस्य कॉन्फ्रेंस व संवाद</div>" +
      "<h2 class=\"profile-name\" style=\"margin-top:3px;\">" + esc(me.name) + "</h2>" +
      "<div class=\"profile-sub\">" + esc(netLabel) + "</div>" +
    "</div>" +
    subNavHtml +
    callStageHtml +
    paneHtml;
  if (chaupalSocialState.activeCallSession) {
    setTimeout(attachMediaToDom, 30);
  }
  kcSyncLiteConferenceAfterRender();
}


function kcSyncLiteConferenceAfterRender() {
  if (typeof attachMediaStreamsToStage === "function") attachMediaStreamsToStage();
}

function kcUpdateConfCountUi() {
  var cnt = Array.isArray(chaupalSocialState.selectedConfEmails) ? chaupalSocialState.selectedConfEmails.length : 0;
  var sumEl = document.getElementById("kc-conf-selected-summary");
  if (sumEl) sumEl.textContent = "✅ चुने गए सदस्य: " + cnt;
  var aBtn = document.getElementById("kc-start-audio-conf-btn");
  if (aBtn) aBtn.textContent = "🎙️ ऑडियो कॉन्फ्रेंस शुरू करें (" + cnt + ")";
  var vBtn = document.getElementById("kc-start-video-conf-btn");
  if (vBtn) vBtn.textContent = "🎥 वीडियो कॉन्फ्रेंस शुरू करें (" + cnt + ")";
}

function toggleConfMemberSelection(emailVal, isChecked) {
  var em = String(emailVal || "").toLowerCase().trim();
  if (!em) return;
  chaupalSocialState.selectedConfInit = true;
  if (!Array.isArray(chaupalSocialState.selectedConfEmails)) chaupalSocialState.selectedConfEmails = [];
  var idx = chaupalSocialState.selectedConfEmails.indexOf(em);
  if (isChecked) {
    if (idx === -1) chaupalSocialState.selectedConfEmails.push(em);
  } else {
    if (idx !== -1) chaupalSocialState.selectedConfEmails.splice(idx, 1);
  }
  kcUpdateConfCountUi();
}

function selectAllCallMembers(checkedBool) {
  chaupalSocialState.selectedConfInit = true;
  var nextList = [];
  document.querySelectorAll(".soc-multi-call-cb").forEach(function(cb) {
    cb.checked = !!checkedBool;
    if (checkedBool) {
      var em = String(cb.value || "").toLowerCase().trim();
      if (em && nextList.indexOf(em) === -1) nextList.push(em);
    }
  });
  chaupalSocialState.selectedConfEmails = nextList;
  kcUpdateConfCountUi();
}

function startMultiPartyCall(modeType) {
  var me = getCurrentMemberIdentity();
  if (!me) { showToast("कृपया पहले लॉगिन करें"); return; }
  var myEm = String(me.email || "").toLowerCase().trim();
  var members = getAllCallableMembers(myEm);
  var nameByEm = {};
  members.forEach(function(m) {
    var e = String(m.email || "").toLowerCase().trim();
    if (e) nameByEm[e] = m.name || e;
  });

  // Collect from live DOM checkboxes AND persisted state so zero selections are ever lost
  var chosenMap = {};
  var domCbs = document.querySelectorAll(".soc-multi-call-cb");
  if (domCbs.length) {
    domCbs.forEach(function(cb) {
      if (!cb.checked) return;
      var em = String(cb.value || "").toLowerCase().trim();
      if (em && em !== myEm) chosenMap[em] = cb.getAttribute("data-name") || nameByEm[em] || em;
    });
  } else if (Array.isArray(chaupalSocialState.selectedConfEmails)) {
    chaupalSocialState.selectedConfEmails.forEach(function(em) {
      var c = String(em || "").toLowerCase().trim();
      if (c && c !== myEm) chosenMap[c] = nameByEm[c] || c;
    });
  }

  var targets = Object.keys(chosenMap).map(function(em) {
    return { email: em, name: chosenMap[em] };
  });
  if (!targets.length) {
    showToast("कृपया कम से कम एक सदस्य चुनें");
    return;
  }
  var labelStr = targets.length > 1 ? ((targets.length + 1) + " सदस्यों की कॉन्फ्रेंस") : targets[0].name;
  startChaupalCallSession(modeType || "video", labelStr, targets[0].email, targets[0].name, targets);
}

function startGroupConferenceCall(modeType, groupId) {
  var me = getCurrentMemberIdentity();
  if (!me) { showToast("कृपया पहले लॉगिन करें"); return; }
  var grp = (state.socialGroups || []).find(function(g) { return g.id === groupId; });
  var members = getAllCallableMembers(me.email);
  var rawEmails = (grp && Array.isArray(grp.members) && grp.members.length)
    ? grp.members.filter(function(e) { return (e || "").toLowerCase().trim() !== me.email; })
    : members.map(function(m) { return m.email; });
  var targets = rawEmails.map(function(em) {
    var clean = (em || "").toLowerCase().trim();
    var found = members.find(function(m) { return (m.email || "").toLowerCase().trim() === clean; });
    return { email: clean, name: (found && found.name) || clean };
  }).filter(function(x) { return !!x.email; });
  var first = targets[0] || { email: "", name: "ग्रुप कॉल" };
  var labelStr = (grp && grp.name) || (targets.length > 1 ? (targets.length + " सदस्यों की ग्रुप कॉल") : first.name);
  startChaupalCallSession(modeType || "video", labelStr, first.email, first.name, targets);
}

function normalizePersonMatchKey(str) {
  return String(str || "")
    .replace(/['‘’"]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function getLinkedPoetForAdmin(a) {
  if (!a) return null;
  var aNameKey = normalizePersonMatchKey(a.name);
  var aEmail = (a.ownerEmail || "").toLowerCase().trim();
  return state.poets.find(function(pt) {
    if (a.linkedPoetId && pt.id === a.linkedPoetId) return true;
    if (aEmail && (pt.ownerEmail || "").toLowerCase().trim() === aEmail) return true;
    var pKey = normalizePersonMatchKey(pt.name);
    if (aNameKey && pKey && (pKey === aNameKey || pKey.indexOf(aNameKey) === 0 || aNameKey.indexOf(pKey) === 0)) return true;
    return false;
  }) || null;
}

function getLinkedAdminForPoet(pt) {
  if (!pt) return null;
  var pNameKey = normalizePersonMatchKey(pt.name);
  var pEmail = (pt.ownerEmail || "").toLowerCase().trim();
  return state.admins.find(function(a) {
    if (a.linkedPoetId && a.linkedPoetId === pt.id) return true;
    if (pEmail && (a.ownerEmail || "").toLowerCase().trim() === pEmail) return true;
    var aKey = normalizePersonMatchKey(a.name);
    if (aKey && pNameKey && (aKey === pNameKey || aKey.indexOf(pNameKey) === 0 || pNameKey.indexOf(aKey) === 0)) return true;
    return false;
  }) || null;
}

function syncAdminToLinkedPoet(admObj) {
  if (!admObj) return;
  var aName = (admObj.name || "").trim();
  var aEmail = (admObj.ownerEmail || "").toLowerCase().trim();
  var matchedPoet = getLinkedPoetForAdmin(admObj);
  if (matchedPoet) {
    matchedPoet.name = aName || matchedPoet.name;
    if (admObj.city) matchedPoet.city = admObj.city;
    if (admObj.photo) matchedPoet.photo = admObj.photo;
    if (aEmail) matchedPoet.ownerEmail = aEmail;
    if (admObj.designation && !matchedPoet.occupation) matchedPoet.occupation = admObj.designation;
    if ((admObj.role || admObj.bio) && !matchedPoet.special) matchedPoet.special = admObj.role || admObj.bio;
    if (admObj.bio) matchedPoet.bio = admObj.bio;
    admObj.linkedPoetId = matchedPoet.id;
    cloudSaveDoc("poets", matchedPoet.id, matchedPoet);
    cloudSaveDoc("admins", admObj.id, admObj);
  } else if (aName) {
    var newPoetId = "poet_" + Date.now();
    var newPoet = {
      id: newPoetId,
      name: aName,
      ownerEmail: aEmail,
      mobile: "",
      birth: "",
      city: admObj.city || "भारत",
      education: "",
      occupation: admObj.designation || "कवि एवं एडमिन मण्डल",
      mainGenres: "गीत, कविता, छंद",
      publications: "",
      awards: "",
      special: admObj.role || admObj.bio || "",
      quote: "",
      socialLink: "",
      photo: admObj.photo || "",
      bio: admObj.bio || ""
    };
    state.poets.push(newPoet);
    admObj.linkedPoetId = newPoetId;
    cloudSaveDoc("poets", newPoetId, newPoet);
    cloudSaveDoc("admins", admObj.id, admObj);
  }
}

/* [v25.29] Removed shadowed duplicate syncPoetToLinkedAdmin (active definition below) */

function reconcileAllPoetAdminLinks() {
  (state.admins || []).forEach(function(a) {
    var pt = getLinkedPoetForAdmin(a);
    if (pt) {
      if (!a.linkedPoetId && pt.id && pt.id.indexOf("auto_") !== 0) a.linkedPoetId = pt.id;
      if (pt.photo && !a.photo) a.photo = pt.photo;
      if (a.photo && !pt.photo) pt.photo = a.photo;
      if (pt.ownerEmail && !a.ownerEmail) a.ownerEmail = pt.ownerEmail;
      if (a.ownerEmail && !pt.ownerEmail) pt.ownerEmail = a.ownerEmail;
      if (pt.city && !a.city) a.city = pt.city;
      if (a.city && !pt.city) pt.city = a.city;
    }
  });
}

function renderAdminsDirectory() {
  var qEl = document.getElementById("admin-search");
  var q = (qEl ? qEl.value : "").trim().toLowerCase();
  var list = state.admins.filter(function(a) { return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((a.name || "") + " " + (a.designation || "") + " " + (a.city || ""), q) : ((a.name + " " + (a.designation || "") + " " + (a.city || "")).toLowerCase().indexOf(q) !== -1)); });
  var cntEl = document.getElementById("admins-dir-count"); if (cntEl) cntEl.textContent = list.length + " सदस्य";
  var grid = document.getElementById("admins-dir-grid"); if (!grid) return;
  grid.innerHTML = list.map(function(a) {
    var lPt = getLinkedPoetForAdmin(a);
    var photoSrc = a.photo || (lPt && lPt.photo) || "";
    var isActAdm = isPersonCurrentlyActive(a) || (lPt && isPersonCurrentlyActive(lPt));
    return "<div class=\"person-card\" onclick=\"openAdminDetail(dec('" + arg(a.id) + "'))\"><div class=\"avatar-md\" style=\"position:relative;\">" + (photoSrc ? ("<img src=\"" + photoSrc + "\">") : esc(initials(a.name))) + (isActAdm ? "<span title=\"सक्रिय\" style=\"position:absolute; right:-3px; bottom:-3px; width:13px; height:13px; border-radius:50%; background:#2563EB; border:2px solid #fff; box-shadow:0 0 8px #2563EB;\"></span>" : "") + "</div><div class=\"person-info\"><div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\"><h3 class=\"person-name\" style=\"margin:0;\">" + esc(a.name) + "</h3>" + activeBlueDotHTML(isActAdm, "सक्रिय") + "</div><div class=\"person-role\">👑 " + esc(a.designation || "") + "</div><div class=\"person-meta\"><span>📍 " + esc(a.city || (lPt && lPt.city) || "") + "</span></div></div></div>";
  }).join("");
}
function openAdminDetail(id) { pushAppView("admin"); state.activeAdminId = id; document.getElementById("admins-list-view").style.display = "none"; document.getElementById("admin-detail-view").style.display = "block"; renderAdminDetail(id); }
function closeAdminDetail(fromPop) { state.activeAdminId = null; document.getElementById("admin-detail-view").style.display = "none"; document.getElementById("admins-list-view").style.display = "block"; if (!fromPop) syncBackAfterUiClose(); }
function renderAdminDetail(id) {
  var a = state.admins.find(function(x) { return x.id === id; }); var c = document.getElementById("admin-detail-view"); if (!a || !c) return;
  var linkedPt = getLinkedPoetForAdmin(a);
  if (linkedPt) syncPoetToLinkedAdmin(linkedPt);
  var merged = Object.assign({}, linkedPt || {}, a, {
    photo: a.photo || (linkedPt && linkedPt.photo) || "",
    city: a.city || (linkedPt && linkedPt.city) || "",
    birth: (linkedPt && linkedPt.birth) || a.birth || "",
    birthPlace: (linkedPt && linkedPt.birthPlace) || a.birthPlace || "",
    education: (linkedPt && linkedPt.education) || a.education || "",
    occupation: a.designation || (linkedPt && linkedPt.occupation) || "",
    mainGenres: (linkedPt && linkedPt.mainGenres) || a.mainGenres || "",
    publications: (linkedPt && linkedPt.publications) || a.publications || "",
    awards: (linkedPt && linkedPt.awards) || a.awards || "",
    special: a.role || (linkedPt && linkedPt.special) || "",
    bio: a.bio || (linkedPt && linkedPt.bio) || "",
    quote: (linkedPt && linkedPt.quote) || a.quote || ""
  });
  var av = merged.photo ? ("<img src=\"" + merged.photo + "\" alt=\"" + esc(merged.name) + "\">") : esc(initials(merged.name));
  var poetPoems = kcGetPoemsForAuthor(linkedPt || a.name, a);
  var poetLinkBtn = linkedPt
    ? ("<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 13px; font-size:12.5px; border-radius:99px; margin-top:8px;\" onclick=\"openPoetProfile(dec('" + arg(linkedPt.name) + "'))\">✒️ कवि कॉर्नर व रचनाएँ देखें (" + poetPoems.length + ")</button>")
    : "";
  c.innerHTML =
    "<button class=\"back-bar\" onclick=\"closeAdminDetail()\">← वापस</button>" +
    "<div class=\"profile-hero\">" +
      "<div class=\"profile-top\">" +
        "<div class=\"avatar-lg\">" + av + "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<h2 class=\"profile-name\">" + esc(merged.name) + "</h2>" +
          "<div class=\"profile-sub\" style=\"color:#FCE29A; font-weight:700;\">👑 " + esc(a.designation || "") + "</div>" +
          "<div class=\"profile-sub\">📍 " + esc(merged.city || "") + "</div>" +
          poetLinkBtn +
          buildProfileChatCallButtonsHTML(merged) +
        "</div>" +
      "</div>" +
      (merged.quote ? ("<div class=\"profile-quote\">“" + esc(merged.quote) + "”</div>") : "") +
    "</div>" +
    renderStructuredBioCard(merged, "प्रबन्धकीय एवं साहित्यिक परिचय", false);
}
function renderSocialLinks() {
  var s = state.settings.socials || DEFAULT_SETTINGS.socials;
  var grid = document.getElementById("social-grid"); if (!grid) return;
  var list = [
    { url: s.facebook, cls: "s-fb", title: "फ़ेसबुक पेज", desc: "लाइव कवि सम्मेलन" },
    { url: s.youtube, cls: "s-yt", title: "यूट्यूब चैनल", desc: "काव्य पाठ एवं वीडियो" },
    { url: s.instagram, cls: "s-ig", title: "इंस्टाग्राम", desc: "भाव-चित्र एवं रील्स" },
    { url: s.x, cls: "s-x", title: "एक्स (X)", desc: "दोहे एवं विचार" },
    { url: s.whatsappCommunity, cls: "s-wa", title: "WhatsApp कम्युनिटी", desc: "रचनाकार परिवार" },
    { url: s.whatsappChannel, cls: "s-wac", title: "WhatsApp चैनल", desc: "दैनिक अपडेट" }
  ];
  grid.innerHTML = list.filter(function(i) { return i.url; }).map(function(i) {
    return "<a class=\"social-card\" href=\"" + esc(i.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\"><div class=\"social-icon " + i.cls + "\">✦</div><div><div class=\"social-title\">" + i.title + "</div><div class=\"social-desc\">" + i.desc + "</div></div></a>";
  }).join("");
}

/* ================= NOTIFICATIONS MODAL ================= */
function openNotificationsModal() {
  if (!document.getElementById("notif-modal").classList.contains("open")) pushAppView("notifs");
  document.getElementById("notif-modal").classList.add("open");
  renderNotificationsModal();
}

function renderNotificationsModal() {
  var body = document.getElementById("notif-modal-body");
  if (!body) return;
  var myEmail = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
  var list = state.notifications.filter(function(n) {
    var te = String((n && n.targetEmail) || "").toLowerCase().trim();
    return !te || (myEmail && te === myEmail);
  });
  body.innerHTML =
    (("Notification" in window && Notification.permission !== "granted")
      ? ("<div class=\"my-profile-card\" style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:12px;\">" +
          "<div style=\"font-size:12.5px;\"><strong>🔔 फ़ोन अलर्ट बंद हैं:</strong> रचना अप्रूवल, संदेश व कॉल की सूचना सीधे फ़ोन पर पाने हेतु अनुमति दें।</div>" +
          "<button class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"enableDevicePushNotifications()\">अनुमति दें ✓</button>" +
        "</div>")
      : "") +
    "<div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;\">" +
      "<span style=\"font-size:12.5px; color:var(--text-muted);\">कुल " + list.length + " सूचनाएँ</span>" +
      "<button class=\"sm-btn\" onclick=\"markAllNotifsRead()\">✓ सभी पढ़ी हुई चिह्नित करें</button>" +
    "</div>" +
    (list.length ? list.map(function(n) {
      var isUnread = state.readNotifIds.indexOf(n.id) === -1;
      var icMap = { comment: "💬", poem: "📜", daad: "👏", like: "❤️", admin_edit: "✏️", poet_profile: "✒️", missed_call: "📵", call: "📞", social_chat: "💬", chat: "💬", swar_sabha: "🎙️", swar_sabha_archive: "⏳", approval: "✅", reply: "✉️", video: "🎬", ebook: "📚", event: "📅", competition: "🏆" };
      var ic = icMap[n.type] || "🪔";
      return "<div class=\"notif-card " + (isUnread ? "unread" : "") + "\" onclick=\"handleNotifClick(dec('" + arg(n.id) + "'))\">" +
        "<div class=\"notif-ic\">" + ic + "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<div style=\"font-weight:700; font-size:13.5px; color:var(--primary);\">" + esc(n.title) + "</div>" +
          "<div style=\"font-size:12.5px; color:var(--text); margin-top:2px; line-height:1.45;\">" + esc(n.body) + "</div>" +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-top:4px;\">" + formatTimeHi(n.createdAt) + (isUnread ? " • नई सूचना" : "") + "</div>" +
        "</div>" +
      "</div>";
    }).join("") : "<div class=\"empty-box\">अभी कोई सूचना नहीं है।</div>");
}

function markAllNotifsRead() {
  state.notifications.forEach(function(n) {
    if (state.readNotifIds.indexOf(n.id) === -1) state.readNotifIds.push(n.id);
  });
  try { localStorage.setItem(READ_NOTIF_KEY, JSON.stringify(state.readNotifIds)); } catch (e) {}
  renderAll();
  renderNotificationsModal();
}

window.kcNavigateToNotificationTarget = function(type, targetId) {
  var nt = String(type || "").trim().toLowerCase();
  var tid = String(targetId || "").trim();
  if (nt === "app_update" || tid.indexOf("app_update_") === 0) {
    switchTab("about");
    if (typeof window.kcCheckAppUpdateFromAbout === "function") setTimeout(window.kcCheckAppUpdateFromAbout, 220);
    return;
  }
  if ((nt === "poem" || nt === "comment" || nt === "daad" || nt === "like" || nt === "admin_edit") && tid) {
    var openPoemWhenReady = function(tries) {
      var found = (state.poems || []).find(function(x) { return x && x.id === tid; });
      if (found) {
        openReader(tid);
        if (nt === "comment") {
          setTimeout(function() {
            var cmtSec = document.querySelector("#reader-body .comments-section");
            if (cmtSec && cmtSec.scrollIntoView) cmtSec.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 260);
        }
        return;
      }
      if (tries === 3 && db) {
        db.collection(ROOT_COL).doc("poems").collection("items").doc(tid).get().then(function(sn) {
          if (sn && sn.exists) {
            var docP = Object.assign({ id: sn.id }, sn.data() || {});
            state.poems = kcDedupeListById([docP].concat(state.poems || []));
            openReader(tid);
          }
        }).catch(function() {});
      }
      if (tries > 0) setTimeout(function() { openPoemWhenReady(tries - 1); }, 260);
    };
    openPoemWhenReady(12);
    return;
  }
  if (nt === "poet_profile" && tid) {
    if (typeof openPoetProfile === "function") setTimeout(function() { openPoetProfile(tid); }, 180);
    return;
  }
  if (nt === "missed_call" || nt === "call") {
    if (tid && tid.indexOf("@") !== -1) chaupalSocialState.selectedPeerEmail = tid.toLowerCase();
    if (typeof window.openChaupalSocial === "function") window.openChaupalSocial("call");
    else { chaupalSocialState.subTab = "call"; switchTab("social"); }
    if (nt === "call" && typeof rejoinLastCallRoom === "function" && !chaupalSocialState.activeCallSession) {
      setTimeout(rejoinLastCallRoom, 250);
    }
    return;
  }
  if (nt === "social_chat" || nt === "chat") {
    if (tid && tid.indexOf("@") !== -1 && typeof window.openDirectChatWithPerson === "function") {
      window.openDirectChatWithPerson(tid.toLowerCase(), "");
      return;
    }
    if (typeof window.openChaupalSocial === "function") window.openChaupalSocial("chat");
    else { chaupalSocialState.subTab = "chat"; switchTab("social"); }
    return;
  }
  if (nt === "swar_sabha_archive") {
    if (typeof window.openSwarSabhaLobby === "function") window.openSwarSabhaLobby("archive");
    return;
  }
  if (nt === "swar_sabha") {
    if (tid && typeof window.ssJoinRoomById === "function") window.ssJoinRoomById(tid);
    else if (typeof window.openSwarSabhaLobby === "function") window.openSwarSabhaLobby();
    return;
  }
  if (nt === "video" || tid.indexOf("vid_") === 0) {
    openManchSub("videos");
    if (tid && typeof openVideoPlayer === "function") setTimeout(function() { openVideoPlayer(tid); }, 240);
    return;
  }
  if (nt === "ebook" || tid.indexOf("eb_") === 0) {
    openManchSub("ebooks");
    if (tid && typeof openPdfReader === "function") setTimeout(function() { openPdfReader(tid); }, 240);
    return;
  }
  if (nt === "event") { openManchSub("events"); return; }
  if (nt === "competition") { openManchSub("competition"); return; }
  if (nt === "reply") { openMyCorner("messages"); return; }
  if (nt === "approval") {
    if (state.adminUnlocked || (typeof window.isMainOrMasterAdmin === "function" && state.currentUser && window.isMainOrMasterAdmin(state.currentUser.email))) {
      openAdminStudio();
      if (state.adminUnlocked && typeof setAdminTab === "function") setAdminTab("approvals");
    } else {
      openMyCorner("poems");
    }
    return;
  }
  openNotificationsModal();
};

function handleNotifClick(id) {
  if (state.readNotifIds.indexOf(id) === -1) {
    state.readNotifIds.push(id);
    try { localStorage.setItem(READ_NOTIF_KEY, JSON.stringify(state.readNotifIds)); } catch (e) {}
  }
  var n = state.notifications.find(function(x) { return x.id === id; });
  closeModal("notif-modal");
  renderAll();
  if (!n) return;
  window.kcNavigateToNotificationTarget(n.type || "info", n.targetId || "");
}

/* ================= READER, DAAD & COMMENTS ================= */
function getDaadCounts(p) { var d = (p && p.daad) || {}; return { wah: Number(d.wah || 0), naman: Number(d.naman || 0), adbhut: Number(d.adbhut || 0) }; }
function getTotalDaad(p) { var d = getDaadCounts(p); return d.wah + d.naman + d.adbhut; }
function burstCelebration(emoji) {
  var layer = document.getElementById("dad-burst-layer"); if (!layer) return;
  for (var i = 0; i < 8; i++) {
    var sp = document.createElement("span"); sp.className = "dad-float"; sp.textContent = emoji;
    sp.style.left = (15 + Math.random() * 70) + "vw"; sp.style.bottom = "20vh";
    layer.appendChild(sp); (function(node) { setTimeout(function() { node.remove(); }, 1800); })(sp);
  }
}
var _kcNotifiedDaadMap = {};
function givePoemDaad(id, type) {
  var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return;
  try { recordPoemView(id, "interact"); } catch (e) {}
  var d = getDaadCounts(p); d[type] = (d[type] || 0) + 1; p.daad = d; saveLocalCache();
  burstCelebration(type === "wah" ? "👏" : (type === "naman" ? "🪔" : "🌹"));
  showToast("दाद पहुंची ✨");
  var el = document.getElementById("daad-cnt-" + type); if (el) el.textContent = d[type];
  if (db) {
    var incObj = { daad: {} };
    incObj.daad[type] = firebase.firestore.FieldValue.increment(1);
    db.collection(ROOT_COL).doc("poems").collection("items").doc(id).set(incObj, { merge: true }).catch(function() {});
  }
  var dKey = id + "|" + type;
  if (!_kcNotifiedDaadMap[dKey]) {
    _kcNotifiedDaadMap[dKey] = true;
    try {
      var ownerEm = kcResolvePoemOwnerEmail(p);
      var myEmD = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
      if (ownerEm && ownerEm !== myEmD) {
        var mePr = myEmD ? (getPoetByEmail(myEmD) || getPendingPoetByEmail(myEmD)) : null;
        var fanNm = (mePr && mePr.name) || (state.currentUser && state.currentUser.displayName) || "एक सहृदय पाठक";
        var dLbl = type === "wah" ? "👏 वाह-वाह" : (type === "naman" ? "🪔 नमन" : "🌹 अद्भुत");
        pushNotification(dLbl + " की दाद मिली: “" + (p.title || "रचना") + "”", fanNm + " ने आपकी रचना की सराहना की है।", "daad", id, ownerEm);
      }
    } catch (eDd) {}
  }
}

var teleprompterTimer = null, teleprompterSpeed = 0, _kcReaderTpFloatY = 0, _kcReaderTpLastTs = 0, _kcReaderTpHold = false, _kcReaderTpResumeAt = 0;
var KC_READER_TP_SPEEDS = [0, 0.5, 0.8, 1.0, 1.5, 2.0];
function stopTeleprompter() {
  teleprompterSpeed = 0;
  if (teleprompterTimer) { try { cancelAnimationFrame(teleprompterTimer); } catch (e) {} clearInterval(teleprompterTimer); teleprompterTimer = null; }
  _kcReaderTpLastTs = 0;
  var b = document.getElementById("tp-toggle-btn");
  if (b) { b.classList.remove("on"); b.textContent = "📜 मंच पाठ"; }
}
function toggleTeleprompter() {
  var body = document.getElementById("reader-body"); if (!body) return;
  teleprompterSpeed = (teleprompterSpeed + 1) % KC_READER_TP_SPEEDS.length;
  if (teleprompterTimer) { try { cancelAnimationFrame(teleprompterTimer); } catch (e) {} clearInterval(teleprompterTimer); teleprompterTimer = null; }
  var b = document.getElementById("tp-toggle-btn");
  var mult = KC_READER_TP_SPEEDS[teleprompterSpeed] || 0;
  if (!mult) { stopTeleprompter(); return; }
  if (b) { b.classList.add("on"); b.textContent = "📜 गति " + mult + "x"; }
  if (!body._kcRTpTouchBound) {
    body._kcRTpTouchBound = true;
    body.addEventListener("touchstart", function() { _kcReaderTpHold = true; }, { passive: true });
    var onUpR = function() { _kcReaderTpHold = false; _kcReaderTpFloatY = body.scrollTop; _kcReaderTpLastTs = 0; _kcReaderTpResumeAt = Date.now() + 300; };
    body.addEventListener("touchend", onUpR, { passive: true });
    body.addEventListener("touchcancel", onUpR, { passive: true });
  }
  _kcReaderTpFloatY = body.scrollTop;
  _kcReaderTpLastTs = 0;
  var stepReaderTp = function(ts) {
    var _rmTp = document.getElementById("reader-modal");
    if (!_rmTp || !_rmTp.classList.contains("open") || !teleprompterSpeed) { stopTeleprompter(); return; }
    if (_kcReaderTpHold || Date.now() < _kcReaderTpResumeAt) {
      _kcReaderTpFloatY = body.scrollTop;
      _kcReaderTpLastTs = ts;
      teleprompterTimer = requestAnimationFrame(stepReaderTp);
      return;
    }
    if (!_kcReaderTpLastTs) { _kcReaderTpLastTs = ts; _kcReaderTpFloatY = body.scrollTop; }
    else {
      var dt = Math.min(48, Math.max(0, ts - _kcReaderTpLastTs));
      _kcReaderTpLastTs = ts;
      var curMult = KC_READER_TP_SPEEDS[teleprompterSpeed] || 1;
      _kcReaderTpFloatY += dt * 0.022 * curMult;
      var maxS = Math.max(0, body.scrollHeight - body.clientHeight);
      if (_kcReaderTpFloatY >= maxS - 0.5) { body.scrollTop = maxS; stopTeleprompter(); return; }
      body.scrollTop = _kcReaderTpFloatY;
    }
    teleprompterTimer = requestAnimationFrame(stepReaderTp);
  };
  teleprompterTimer = requestAnimationFrame(stepReaderTp);
}

var mehfilAudioCtx = null, mehfilAudioTimer = null, mehfilPlaying = false;
function stopMehfilMusic() {
  mehfilPlaying = false;
  if (typeof window.kcs16Action === "function") {
    try { window.kcs16Action("music", "off"); } catch (e) {}
  }
  var b = document.getElementById("mehfil-music-btn");
  if (b) { b.classList.remove("on"); b.textContent = "🎶 महफ़िल धुन"; }
}
function toggleMehfilMusic() {
  if (typeof window.kcPlayOrStopRealLibraryMusicForReader === "function") {
    var r = window.kcPlayOrStopRealLibraryMusicForReader();
    var b = document.getElementById("mehfil-music-btn");
    if (r.playing) {
      mehfilPlaying = true;
      if (b) { b.classList.add("on"); b.textContent = "⏹️ धुन रोकें"; }
      return;
    }
    if (r.needsUpload) {
      showToast("🎵 फ़ोन से अपनी असली MP3 धुन चुनें (स्थायी सेव होगी)");
      var inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "audio/*";
      inp.onchange = function() {
        if (typeof window.kcs16LoadCustomMusic === "function") window.kcs16LoadCustomMusic(inp);
        mehfilPlaying = true;
        if (b) { b.classList.add("on"); b.textContent = "⏹️ धुन रोकें"; }
      };
      inp.click();
      return;
    }
    mehfilPlaying = false;
    if (b) { b.classList.remove("on"); b.textContent = "🎶 महफ़िल धुन"; }
    showToast("महफ़िल धुन बंद");
  }
}

function openReader(poemId) {
  var p = state.poems.find(function(x) { return x.id === poemId; });
  if (!p) return;
  var rModal = document.getElementById("reader-modal");
  if (rModal && !rModal.classList.contains("open")) {
    try { pushAppView("reader"); } catch (e) {}
  }
  try { recordPoemView(poemId); } catch (e) {}
  try { stopTeleprompter(); } catch (e) {}
  state.currentReaderPoemId = poemId;
  var liked = state.favorites.indexOf(p.id) !== -1; var d = getDaadCounts(p);
  var _blkCmt = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var poemComments = state.comments.filter(function(c) { return c.poemId === p.id && (!_blkCmt.length || _blkCmt.indexOf(String(c.authorName || c.author || "").trim()) === -1); });
  var defaultCommenter = "";
  if (state.currentUser && state.currentUser.email) {
    var pr = getPoetByEmail(state.currentUser.email) || getPendingPoetByEmail(state.currentUser.email);
    defaultCommenter = pr ? pr.name : (state.currentUser.displayName || state.currentUser.email.split("@")[0]);
  }

  document.getElementById("reader-head-genre").textContent = (p.genre || "काव्य") + " • काव्य पाठ";
  document.getElementById("reader-body").innerHTML =
    "<div class=\"mehfil-strip\"><div style=\"display:flex; gap:6px;\"><button id=\"mehfil-music-btn\" class=\"mehfil-pill " + (mehfilPlaying ? "on" : "") + "\" onclick=\"toggleMehfilMusic()\">" + (mehfilPlaying ? "🎶 धुन चल रही है" : "🎶 महफ़िल धुन") + "</button><button id=\"tp-toggle-btn\" class=\"mehfil-pill\" onclick=\"toggleTeleprompter()\">📜 मंच पाठ</button></div></div>" +
    "<div class=\"reader-paper\">" +
      "<div style=\"display:flex; justify-content:center; gap:6px; flex-wrap:wrap;\">" +
        "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
        (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
        "<span class=\"mood-tag\">🌐 " + esc(typeof window.kcGetPoemLanguageLabel === "function" ? window.kcGetPoemLanguageLabel(p.language || "हिन्दी") : (p.language || "हिन्दी")) + "</span>" +
        (!isViewsHiddenForPoetName(p.poet) ? ("<span id=\"reader-views-badge\" class=\"mood-tag\">👁️ " + Number(p.views || 0) + " बार देखा गया</span>") : "") +
      "</div>" +
      "<h2 class=\"reader-poem-title\">" + esc(p.title) + "</h2>" +
      "<div style=\"display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;\"><button class=\"reader-poet-btn\" style=\"margin-bottom:0;\" onclick=\"openPoetProfile(dec(\'" + arg(p.poet) + "\'))\">✒️ " + esc(p.poet) + "</button>" + buildFollowActionBtnHTML(p.poet, "", "padding:5px 12px; font-size:12px; border-radius:99px;") + "</div>" +
      (function() {
        var _pubTs = (typeof window.kcResolvePoemPubTs === "function") ? window.kcResolvePoemPubTs(p) : Number(p.createdAt || 0);
        var _pubStr = (_pubTs && typeof window.kcFormatDateTime === "function") ? window.kcFormatDateTime(_pubTs, false) : "";
        if (!_pubStr) return "";
        var _updTs = Number(p.updatedAt || 0);
        var _updStr = (_updTs && _pubTs && (_updTs - _pubTs) > 120000 && typeof window.kcFormatDateOnly === "function") ? (" • अद्यतन: " + window.kcFormatDateOnly(_updTs, true)) : "";
        return "<div style=\"text-align:center; font-size:11.5px; color:var(--text-muted); margin-bottom:11px;\">📅 प्रकाशित: " + esc(_pubStr) + esc(_updStr) + "</div>";
      })() +
      (function() {
        var _rCov = (typeof window.kcGetCachedAiBhavForPoem === "function" ? window.kcGetCachedAiBhavForPoem(p) : "") || p.customCover || p.aiBhavImage || p.bhavImage || "";
        return _rCov ? ("<div><img class=\"reader-bhav-img\" data-kc-poem-id=\"" + esc(p.id) + "\" src=\"" + esc(_rCov) + "\" referrerpolicy=\"no-referrer\" alt=\"रचना भाव-चित्र\" /><div style=\"margin-bottom:10px;\"><button type=\"button\" class=\"sm-btn\" onclick=\"kcDownloadPoemCoverById(dec('" + arg(p.id) + "'))\">⬇️ भाव चित्र गैलरी में सेव करें</button></div></div>") : "";
      })() +
      "<div id=\"reader-poem-text\" class=\"reader-text\" style=\"font-size:" + state.readerFontSize + "px;\">" + esc(p.content) + "</div>" +
    "</div>" +
    "<div class=\"daad-bar\"><button class=\"daad-btn\" onclick=\"givePoemDaad(dec(\'" + arg(p.id) + "\'), \'wah\')\">👏 वाह-वाह <span class=\"daad-cnt\" id=\"daad-cnt-wah\">" + d.wah + "</span></button><button class=\"daad-btn\" onclick=\"givePoemDaad(dec(\'" + arg(p.id) + "\'), \'naman\')\">🪔 नमन <span class=\"daad-cnt\" id=\"daad-cnt-naman\">" + d.naman + "</span></button><button class=\"daad-btn\" onclick=\"givePoemDaad(dec(\'" + arg(p.id) + "\'), \'adbhut\')\">🌹 अद्भुत <span class=\"daad-cnt\" id=\"daad-cnt-adbhut\">" + d.adbhut + "</span></button></div>" +
    "<div class=\"reader-toolbar\"><button class=\"action-btn\" onclick=\"adjustReaderFont(-2)\">अ-</button><button class=\"action-btn\" onclick=\"adjustReaderFont(2)\">अ+</button><button class=\"action-btn\" onclick=\"toggleFavorite(dec(\'" + arg(p.id) + "\'))\">" + (liked ? "♥ सहेजा गया" : "♡ पसंदीदा") + "</button><button class=\"action-btn\" onclick=\"copyPoem(dec(\'" + arg(p.id) + "\'))\">📋 कॉपी</button><button class=\"action-btn primary\" onclick=\"shareWhatsApp(dec(\'" + arg(p.id) + "\'))\">📲 WhatsApp</button><button class=\"action-btn gold\" onclick=\"openBhavStudio(dec(\'" + arg(p.id) + "\'))\">🎨 भाव-कार्ड स्टूडियो</button><button type=\"button\" class=\"action-btn\" style=\"border-color:rgba(217,38,78,0.45);color:#D9264E;\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal(\'poem\', dec(\'" + arg(p.id) + "\'), dec(\'" + arg(p.title || "") + "\'), dec(\'" + arg(p.poet || "") + "\'))\">🚩 रिपोर्ट</button></div>" +
    "<div class=\"comments-section\">" +
      "<h3 class=\"section-title\" style=\"margin-bottom:10px;\">💬 पाठक भाव-टिप्पणी (" + poemComments.length + ")</h3>" +
      "<div class=\"form-box\" style=\"padding:12px;\">" +
        "<div class=\"field\" style=\"margin-bottom:8px;\"><input id=\"cmt-author-in\" value=\"" + esc(defaultCommenter) + "\" placeholder=\"आपका शुभ नाम *\" /></div>" +
        "<div class=\"field\" style=\"margin-bottom:8px;\"><textarea id=\"cmt-text-in\" style=\"min-height:64px;\" placeholder=\"रचना पर अपनी भावपूर्ण टिप्पणी लिखें...\"></textarea></div>" +
        "<button class=\"action-btn primary\" style=\"padding:8px 14px; font-size:13px;\" onclick=\"postPoemComment(dec(\'" + arg(p.id) + "\'))\">💬 टिप्पणी प्रकाशित करें</button>" +
      "</div>" +
      (poemComments.length ? poemComments.map(function(c) {
        var canDel = !!state.adminUnlocked || (state.currentUser && state.currentUser.email && c.authorEmail === state.currentUser.email);
        return "<div class=\"comment-item\">" +
          "<div class=\"comment-head\">" +
            "<span class=\"comment-author\">✒️ " + esc(c.authorName) + "</span>" +
            "<span><span class=\"comment-time\">" + formatTimeHi(c.createdAt) + "</span>" + " <button type=\"button\" class=\"sm-btn\" style=\"padding:2px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट करें\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal(\'comment\', dec(\'" + arg(c.id || "") + "\'), dec(\'" + arg((c.text || "").slice(0, 60)) + "\'), dec(\'" + arg(c.authorName || "") + "\'))\">🚩</button>" + (canDel ? (" <button class=\"sm-btn del\" style=\"padding:2px 6px; font-size:10px;\" onclick=\"deletePoemComment(dec(\'" + arg(c.id) + "\'), dec(\'" + arg(p.id) + "\'))\">✕</button>") : "") + "</span>" +
          "</div>" +
          "<div class=\"comment-body\">" + esc(c.text) + "</div>" +
        "</div>";
      }).join("") : "<div style=\"font-size:13px; color:var(--text-muted); text-align:center; padding:10px;\">पहली टिप्पणी लिखकर रचनाकार का उत्साहवर्धन करें।</div>") +
    "</div>";
  if (rModal) rModal.classList.add("open");
}

function postPoemComment(poemId) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var p = state.poems.find(function(x) { return x.id === poemId; });
  if (!p) return;
  var authorName = ((document.getElementById("cmt-author-in") || { value: "" }).value || "").trim();
  var text = ((document.getElementById("cmt-text-in") || { value: "" }).value || "").trim();
  if (!authorName || !text) { showToast("कृपया नाम और टिप्पणी दोनों लिखें"); return; }
  var id = "cmt_" + Date.now();
  var item = {
    id: id,
    poemId: poemId,
    poemTitle: p.title,
    authorName: authorName,
    authorEmail: (state.currentUser && state.currentUser.email) || "",
    text: text,
    createdAt: Date.now()
  };
  state.comments.unshift(item);
  try { recordPoemView(poemId, "interact"); } catch (e) {}
  cloudSaveDoc("comments", id, item).then(function() {
    var cmtTargetEm = kcResolvePoemOwnerEmail(p);
    pushNotification(
      "💬 रचना पर नई टिप्पणी: “" + p.title + "”",
      authorName + ": " + (text.length > 60 ? (text.slice(0, 58) + "…") : text),
      "comment",
      poemId,
      cmtTargetEm
    );
    renderAll();
    openReader(poemId);
    showToast("आपकी टिप्पणी जुड़ गई 💬");
  });
}

function deletePoemComment(cmtId, poemId) {
  state.comments = state.comments.filter(function(c) { return c.id !== cmtId; });
  cloudDeleteDoc("comments", cmtId).then(function() {
    renderAll();
    openReader(poemId);
    showToast("टिप्पणी हटाई गई");
  });
}

(function(){ try { var savedFs = parseFloat(localStorage.getItem("kc_reader_font_size_v1") || ""); if (savedFs >= 14 && savedFs <= 28 && window.state) state.readerFontSize = savedFs; } catch (e) {} })();
function adjustReaderFont(delta) { state.readerFontSize = Math.max(14, Math.min(28, Number(state.readerFontSize || 19) + delta)); try { localStorage.setItem("kc_reader_font_size_v1", String(state.readerFontSize)); } catch (e) {} var el = document.getElementById("reader-poem-text"); if (el) el.style.fontSize = state.readerFontSize + "px"; }
function copyPoem(id) { var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return; window.kcCopyTextUniversal("*" + p.title + "*\n\n" + p.content + "\n\n— " + p.poet, "कविता कॉपी हो गई 📋"); }
function shareWhatsApp(id) { var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return; var _appLnk = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("poem", p.id, { t: p.title, sub: p.poet }) : window.kcGetAppShareUrl(); window.open("https://wa.me/?text=" + encodeURIComponent("*" + p.title + "*\n\n" + p.content + "\n\n— *" + p.poet + "*\n🪔 काव्य चौपाल ऐप में सीधे पढ़ें (या इंस्टॉल करें):\n" + _appLnk), "_blank"); }

function openBhavStudio(id) {
  var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return;
  state.bhavPoemId = id;
  var linesArr = (p.content || "").split("\n").map(function(l) { return l.trim(); }).filter(function(l) { return l && l.indexOf("--") !== 0; });
  state.bhavCustomText = linesArr.slice(0, 4).join("\n");
  if (!document.getElementById("bhav-modal").classList.contains("open")) pushAppView("bhav");
  document.getElementById("bhav-modal").classList.add("open");
  renderBhavStudio();
}
function setBhavTheme(th) { state.bhavTheme = th; renderBhavStudio(); }
function renderBhavStudio() {
  var body = document.getElementById("bhav-studio-body"); var p = state.poems.find(function(x) { return x.id === state.bhavPoemId; }); if (!body || !p) return;
  var themes = [
    { id: "parchment", name: "📜 प्राचीन पृष्ठ" },
    { id: "royal_crimson", name: "🪔 भव्य सिंदूरी" },
    { id: "night_mehfil", name: "🌙 रात्रि चाँदनी" },
    { id: "swarna_darbar", name: "✨ स्वर्ण दरबार" }
  ];
  body.innerHTML = "<div class=\"field\"><label>1. थीम चुनें</label><div class=\"theme-cards-row\">" + themes.map(function(t) { return "<button class=\"theme-opt " + (state.bhavTheme === t.id ? "active" : "") + "\" onclick=\"setBhavTheme(\'" + t.id + "\')\">" + t.name + "</button>"; }).join("") + "</div></div><div class=\"field\"><label>2. पंक्तियाँ</label><textarea style=\"min-height:84px;\" oninput=\"state.bhavCustomText=this.value; drawBhavCardCanvas(false)\">" + esc(state.bhavCustomText) + "</textarea></div><img id=\"bhav-preview-img\" class=\"studio-preview-img\" /><div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn gold\" onclick=\"drawBhavCardCanvas(true)\">⬇️ 1080×1080 गैलरी में सेव</button><button type=\"button\" class=\"action-btn primary\" onclick=\"kcShareCurrentBhavCard()\">📲 कार्ड शेयर करें</button></div>";
  drawBhavCardCanvas(false);
}
function drawBhavCardCanvas(triggerDownload) {
  var p = state.poems.find(function(x) { return x.id === state.bhavPoemId; }); if (!p) return;
  var canvas = document.getElementById("bhav-canvas");
  var PAL_MAP = {
    parchment: { bg1: "#FDF5E4", bg2: "#E8CA96", hd: "#7B1620", tx: "#24120B", light: true },
    royal_crimson: { bg1: "#68111B", bg2: "#22060D", hd: "#F7DC8B", tx: "#FFF8EA", light: false },
    night_mehfil: { bg1: "#182142", bg2: "#080B1A", hd: "#FCE29A", tx: "#F6EFE2", light: false },
    swarna_darbar: { bg1: "#FFFDF6", bg2: "#F2DFB6", hd: "#7B1620", tx: "#26140D", light: true }
  };
  var PAL = PAL_MAP[state.bhavTheme] || PAL_MAP.royal_crimson;
  var url = renderAdaptiveRoyalPosterToCanvas(canvas, {
    title: p.title || "",
    poet: p.poet || "काव्य चौपाल",
    genre: p.genre || "काव्य",
    moodId: detectPoemMood(p.content, p.mood),
    content: state.bhavCustomText || p.content || "",
    maxLines: 8,
    bg1: PAL.bg1,
    bg2: PAL.bg2,
    accent: PAL.hd,
    textColor: PAL.tx,
    isLight: PAL.light,
    mime: "image/png",
    quality: 0.95
  });
  var img = document.getElementById("bhav-preview-img");
  if (img && url) img.src = url;
  if (triggerDownload && url) {
    if (typeof window.kcDownloadImageDataUrl === "function") {
      window.kcDownloadImageDataUrl(url, "kavya-chaupal-bhav-" + p.id + ".png", (p.title || "काव्य चौपाल") + " — सारस्वत भाव-कार्ड", (p.poet ? ("✒️ " + p.poet) : "काव्य चौपाल"));
    } else {
      var a = document.createElement("a");
      a.download = "kavya-chaupal-bhav-" + p.id + ".png";
      a.href = url;
      a.click();
      showToast("सारस्वत भाव-कार्ड डाउनलोड हुआ 🎨✨");
    }
  }
}
function kcShareCurrentBhavCard() {
  var img = document.getElementById("bhav-preview-img");
  var p = state.poems.find(function(x) { return x.id === state.bhavPoemId; });
  var dataUrl = img && img.src ? img.src : "";
  if (!dataUrl || dataUrl.indexOf("data:image") !== 0) { showToast("पहले भाव-कार्ड तैयार होने दें"); return; }
  var appLnk = (p && typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("poem", p.id, { t: p.title, sub: p.poet }) : window.kcGetAppShareUrl();
  var shareTxt = (p ? ("*" + p.title + "* — " + p.poet + "\n") : "") + "🪔 काव्य चौपाल ऐप पर पढ़ें व जुड़ें:\n" + appLnk;
  if (typeof window.kcShareImageCardWithText === "function") {
    window.kcShareImageCardWithText(dataUrl, "kavya-chaupal-bhav-" + (p ? p.id : Date.now()) + ".jpg", (p ? p.title : "काव्य चौपाल भाव-कार्ड"), shareTxt);
  }
}


function openAdminStudio() { if (!document.getElementById("admin-modal").classList.contains("open")) pushAppView("studio"); document.getElementById("admin-modal").classList.add("open"); if (typeof window.kcLoadAdminAndCornerData === "function") window.kcLoadAdminAndCornerData(true); renderAdminStudio(); }
function closeModal(id, fromPop) {
  if (id === "reader-modal" && typeof window.kcCloseWordMeaningPopover === "function") window.kcCloseWordMeaningPopover(); if (id === "reader-modal") { stopTeleprompter(); stopMehfilMusic(); state.currentReaderPoemId = null; } if (id === "pdf-modal") { try { if (window._kcActivePdfBlobUrl) { URL.revokeObjectURL(window._kcActivePdfBlobUrl); window._kcActivePdfBlobUrl = ""; } } catch (e) {} } var el = document.getElementById(id); var wasOpen = el && el.classList.contains("open"); if (el) el.classList.remove("open"); if (wasOpen && !fromPop) syncBackAfterUiClose(); }
function closeModalOnBg(e, id) { if (e.target.id === id) { if (id === "video-modal") closeVideoModal(); else closeModal(id); } }

function unlockAdmin() {
  var pinEl = document.getElementById("admin-pin-input");
  var val = (pinEl ? pinEl.value : "").trim();
  if (val === String(state.settings.adminPin || "1234")) {
    state.adminUnlocked = true;
    state._adminUnlockedByPin = true;
    var pendTotal = state.pendingPoems.length + state.pendingPoets.length;
    if (pendTotal > 0) state.adminTab = "approvals";
    renderAdminStudio(); showToast("एडमिन स्टूडियो खुल गया 👑");
  } else { showToast("ग़लत पिन!"); }
}

function setAdminTab(t) {
  state.adminTab = t;
  state.editingPoemId = null; state.editingPoetId = null; state.editingAdminId = null;
  state.editingEventId = null; state.editingVideoId = null; state.editingEbookId = null;
  state.tempPoetPhoto = ""; state.tempPoetPhotoCleared = false;
  state.tempAdminPhoto = ""; state.tempAdminVideoFile = null;
  state.tempAdminPoemCover = ""; state.tempAdminPoemCoverCleared = false;
  renderAdminStudio();
}

function handleImageUpload(input, targetKey, previewId, maxDim, keepPng) {
  if (!maxDim) maxDim = 320;
  var file = input.files && input.files[0]; if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    var img = new Image();
    img.onload = function() {
      var w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      var dataUrl = (keepPng && file.type === "image/png") ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.82);
      state[targetKey] = dataUrl;
      if (targetKey === "tempPoetPhoto") state.tempPoetPhotoCleared = false;
      if (targetKey === "tempPublicPoetPhoto") state.tempPublicPoetPhotoCleared = false;
      if (targetKey === "tempAdminPhoto") state.tempAdminPhotoCleared = false;
      var prev = document.getElementById(previewId); if (prev) prev.innerHTML = "<img src=\"" + dataUrl + "\" alt=\"preview\">";
      showToast("कवि चित्र तैयार है ✓");
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

var MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB (1,02,400 KB)
var pdfDbPromise = null;

function openPdfIndexedDb() {
  if (pdfDbPromise) return pdfDbPromise;
  pdfDbPromise = new Promise(function(resolve) {
    if (!window.indexedDB) return resolve(null);
    var req = window.indexedDB.open("kavya_chaupal_pdf_store_v1", 1);
    req.onupgradeneeded = function(e) {
      var d = e.target.result;
      if (!d.objectStoreNames.contains("pdfs")) {
        d.createObjectStore("pdfs", { keyPath: "id" });
      }
    };
    req.onsuccess = function(e) { resolve(e.target.result); };
    req.onerror = function() { resolve(null); };
  });
  return pdfDbPromise;
}

function savePdfToIndexedDb(id, blobOrData, fileName) {
  return openPdfIndexedDb().then(function(idb) {
    if (!idb) return false;
    return new Promise(function(resolve) {
      try {
        var tx = idb.transaction("pdfs", "readwrite");
        tx.objectStore("pdfs").put({ id: id, blob: blobOrData, name: fileName || "pustak.pdf", savedAt: Date.now() });
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      } catch (e) { resolve(false); }
    });
  });
}

function loadPdfRecordFromIndexedDb(id) {
  return openPdfIndexedDb().then(function(idb) {
    if (!idb) return null;
    return new Promise(function(resolve) {
      try {
        var tx = idb.transaction("pdfs", "readonly");
        var req = tx.objectStore("pdfs").get(id);
        req.onsuccess = function() {
          var rec = req.result;
          resolve((rec && rec.blob) ? rec.blob : null);
        };
        req.onerror = function() { resolve(null); };
      } catch (e) { resolve(null); }
    });
  });
}

function loadPdfFromIndexedDb(id) {
  return loadPdfRecordFromIndexedDb(id).then(function(raw) {
    if (!raw) return null;
    if (raw instanceof Blob) return URL.createObjectURL(raw);
    return raw;
  });
}

function handlePdfUpload(input) {
  var file = input.files && input.files[0];
  if (!file) return;
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
    showToast("कृपया केवल PDF फ़ाइल चुनें");
    return;
  }
  if (file.size > MAX_PDF_BYTES) {
    showToast("अधिकतम साइज 100 MB (1,02,400 KB) तक अनुमन्य है");
    return;
  }
  state.tempEbookPdfBlob = file;
  state.tempEbookPdfName = file.name;
  state.tempEbookPdfSizeKb = Math.round(file.size / 1024);
  if (file.size <= 750 * 1024) {
    var reader = new FileReader();
    reader.onload = function(ev) { state.tempEbookPdfData = ev.target.result; };
    reader.readAsDataURL(file);
  } else {
    state.tempEbookPdfData = "";
  }
  var lbl = document.getElementById("pdf-file-status");
  if (lbl) lbl.textContent = "✅ चुना गया: " + file.name + " (" + state.tempEbookPdfSizeKb + " KB)";
  showToast("PDF फ़ाइल (" + state.tempEbookPdfSizeKb + " KB) तैयार है 📖");
}

window.kcFilterAdminListInPlace = function(val, containerId, countId) {
  var box = document.getElementById(containerId);
  if (!box) return;
  var q = String(val || "").trim();
  var items = box.querySelectorAll(".admin-list-item");
  var vis = 0;
  for (var i = 0; i < items.length; i++) {
    var el = items[i];
    var hay = el.textContent || "";
    var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
    el.style.display = ok ? "" : "none";
    if (ok) vis++;
  }
  var cEl = countId ? document.getElementById(countId) : null;
  if (cEl) cEl.textContent = vis + " / " + items.length;
};

function renderAdminStudio() {
  var body = document.getElementById("admin-body"); if (!body) return;
  if (!state.adminUnlocked) {
    body.innerHTML =
      "<div class=\"auth-gate-box\" style=\"text-align:center;\">" +
      "<div style=\"font-size:42px; margin-bottom:6px;\">👑</div>" +
      "<h3 class=\"font-royal\" style=\"font-size:24px; margin:0 0 6px; color:var(--primary);\">एडमिन खाता एवं पिन प्रवेश</h3>" +
      "<p style=\"font-size:12.5px; color:var(--text-muted); margin:0 0 12px;\">Google लॉगिन से, या ईमेल-पासवर्ड अथवा पिन से सीधे खोलें।</p>" +
      "<button class=\"google-auth-btn\" onclick=\"signInWithGoogle('admin')\"><span>🔐</span><span>एडमिन खाता लॉगिन करें</span></button>" +
      "<div class=\"auth-divider\">— या एडमिन ईमेल व पासवर्ड से लॉगिन करें —</div>" +
      "<div id=\"adm-auth-feedback\" style=\"display:none; padding:10px 12px; border-radius:11px; border:1px solid; font-size:12.5px; font-weight:600; margin-bottom:10px; line-height:1.5; text-align:left;\"></div>" +
      "<div class=\"field\" style=\"text-align:left;\"><label>एडमिन ईमेल</label><input id=\"adm-login-email\" type=\"email\" value=\"" + esc(state.settings.adminEmail || "") + "\" placeholder=\"आपका एडमिन ईमेल\" /></div>" +
      "<div class=\"field\" style=\"text-align:left;\"><label>पासवर्ड</label><input id=\"adm-login-pass\" type=\"password\" placeholder=\"खाता पासवर्ड\" onkeydown=\"if(event.key==='Enter') signInAdminEmailPass()\" />" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-top:7px; font-size:12.5px;\"><label style=\"display:inline-flex; align-items:center; gap:6px; margin:0; color:var(--text); font-weight:600; cursor:pointer;\"><input type=\"checkbox\" style=\"width:auto; margin:0;\" onchange=\"togglePasswordVisibility('adm-login-pass', this)\" /> पासवर्ड दिखाएँ</label><button type=\"button\" class=\"sm-btn\" onclick=\"sendForgotPasswordReset('adm-login-email', 'adm-auth-feedback')\">🔑 फॉरगेट पासवर्ड</button></div></div>" +
      "<div style=\"margin-bottom:14px;\"><button type=\"button\" class=\"action-btn gold\" style=\"width:100%;\" onclick=\"signInAdminEmailPass()\">ईमेल-पासवर्ड से एडमिन लॉगिन</button></div>" +
      "<div class=\"auth-divider\">— या त्वरित पिन से खोलें —</div>" +
      "<input id=\"admin-pin-input\" type=\"password\" inputmode=\"numeric\" placeholder=\"पिन लिखें...\" style=\"max-width:220px; text-align:center; font-size:20px; letter-spacing:6px; padding:10px; border-radius:12px; border:1.5px solid var(--gold); background:var(--bg); color:var(--text); margin-bottom:12px;\" onkeydown=\"if(event.key==='Enter') unlockAdmin()\" />" +
      "<div><button type=\"button\" class=\"action-btn primary\" onclick=\"unlockAdmin()\">पिन से स्टूडियो खोलें →</button></div>" +
      "</div>";
    return;
  }

  var sahityaIds = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
  var contentHtml = "";

  if (state.adminTab === "sahitya_pick") {
    var sahityaPoetsArr = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
    var qPtAdm = String(state._admSahityaPoetQ || "").trim();
    var qPmAdm = String(state._admSahityaPoemQ || "").trim();

    window.kcBuildAdmSahityaPoetsListHtml = function(qStr) {
      var arrP = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
      var normSp = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
      var spSet = {};
      arrP.forEach(function(nm) { var k = normSp(nm); if (k) spSet[k] = true; });
      var qClean = String(qStr || "").trim();
      var list = (typeof getAllPoetObjects === "function" ? getAllPoetObjects() : (state.poets || [])).filter(function(pt) {
        if (!pt || !pt.name) return false;
        if (!qClean) return true;
        var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.mainGenres || "");
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, qClean) : (hay.toLowerCase().indexOf(qClean.toLowerCase()) !== -1);
      }).sort(function(a, b) {
        var as = spSet[normSp(a.name)] ? 1 : 0;
        var bs = spSet[normSp(b.name)] ? 1 : 0;
        if (as !== bs) return bs - as;
        return String(a.name || "").localeCompare(String(b.name || ""), "hi");
      });
      if (!list.length) return "<div class=\"empty-box\" style=\"padding:12px;\">इस खोज से कोई कवि नहीं मिला।</div>";
      return list.map(function(pt) {
        var isSel = !!spSet[normSp(pt.name)];
        var pCnt = (typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(pt, null).length : 0;
        return "<div class=\"admin-list-item\">" +
          "<div class=\"admin-item-info\">" +
            "<div class=\"admin-item-title\">✒️ " + esc(pt.name) + " <span class=\"mini-badge\">📜 " + pCnt + " रचनाएँ</span>" + (isSel ? " <span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">✦ चयनित</span>" : "") + "</div>" +
            "<div class=\"admin-item-sub\">📍 " + esc(pt.city || "भारत") + "</div>" +
          "</div>" +
          "<div class=\"admin-item-btns\">" +
            "<button type=\"button\" class=\"" + (isSel ? "sm-btn del" : "btn-approve") + "\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); renderAdminStudio();}\">" + (isSel ? "✕ हटाएँ" : "✒️ + शामिल करें") + "</button>" +
          "</div>" +
        "</div>";
      }).join("");
    };

    window.kcBuildAdmSahityaPoemsListHtml = function(qStr) {
      var sIds = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
      var qClean = String(qStr || "").trim();
      var list = (state.poems || []).filter(function(p) {
        if (!p || !p.id) return false;
        if (!qClean) return true;
        var hay = (p.title || "") + " " + (p.poet || "") + " " + (p.genre || "");
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, qClean) : (hay.toLowerCase().indexOf(qClean.toLowerCase()) !== -1);
      });
      if (!list.length) return "<div class=\"empty-box\" style=\"padding:12px;\">इस खोज से कोई रचना नहीं मिली।</div>";
      return list.slice(0, 120).map(function(p) {
        var picked = sIds.indexOf(p.id) !== -1;
        return "<div class=\"admin-list-item\">" +
          "<div class=\"admin-item-info\">" +
            "<div class=\"admin-item-title\">" + esc(p.title) + " <span class=\"mini-badge\">" + esc(p.genre || "काव्य") + "</span></div>" +
            "<div class=\"admin-item-sub\">✒️ " + esc(p.poet) + " • " + esc(String(p.content || "").replace(/\n+/g, " ").slice(0, 85)) + "</div>" +
          "</div>" +
          "<div class=\"admin-item-btns\">" +
            "<button type=\"button\" class=\"" + (picked ? "sm-btn del" : "btn-approve") + "\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(p.id) + "')); renderAdminStudio();\">" + (picked ? "✓ चयनित (हटाएँ)" : "+ जोड़ें") + "</button>" +
          "</div>" +
        "</div>";
      }).join("");
    };

    window.kcFilterAdmSahityaPoetsInPlace = function(val) {
      state._admSahityaPoetQ = String(val || "");
      var box = document.getElementById("adm-sahitya-poets-list");
      if (box) box.innerHTML = window.kcBuildAdmSahityaPoetsListHtml(state._admSahityaPoetQ);
    };

    window.kcFilterAdmSahityaPoemsInPlace = function(val) {
      state._admSahityaPoemQ = String(val || "");
      var box = document.getElementById("adm-sahitya-poems-list");
      if (box) box.innerHTML = window.kcBuildAdmSahityaPoemsListHtml(state._admSahityaPoemQ);
    };

    contentHtml =
      "<div class=\"form-box\" style=\"margin-bottom:14px; border:1.5px solid var(--gold);\">" +
        "<h4 class=\"section-title\">👑 चौपाल साहित्य में कवि शामिल करें (" + sahityaPoetsArr.length + " चयनित)</h4>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:9px;\">जिस कवि को आप यहाँ से चुन लेंगे, उनकी <strong>सभी पुरानी व आने वाली हर नई रचना स्वतः होम (चौपाल साहित्य)</strong> में दिखने लगेगी।</div>" +
        (sahityaPoetsArr.length
          ? ("<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;\">" +
              sahityaPoetsArr.map(function(nm) {
                return "<span class=\"mini-badge\" style=\"background:#15803D; color:#FFF; padding:4px 9px;\">✒️ " + esc(nm) + " <button type=\"button\" style=\"background:none;border:none;color:#FEF08A;font-weight:900;cursor:pointer;margin-left:3px;\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(nm) + "')); renderAdminStudio();}\">✕</button></span>";
              }).join("") +
            "</div>")
          : "") +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" value=\"" + esc(qPtAdm) + "\" placeholder=\"कवि का नाम या शहर खोजें...\" oninput=\"kcFilterAdmSahityaPoetsInPlace(this.value)\" /></div>" +
        "<div id=\"adm-sahitya-poets-list\" style=\"max-height:310px; overflow-y:auto;\">" + window.kcBuildAdmSahityaPoetsListHtml(qPtAdm) + "</div>" +
      "</div>" +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">📜 व्यक्तिगत रचनाएँ चुनें (" + sahityaIds.length + " चयनित)</h4>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:9px;\">किसी अन्य कवि की केवल एक विशेष रचना चुनना हो तो यहाँ से जोड़ें या हटाएँ।</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" value=\"" + esc(qPmAdm) + "\" placeholder=\"रचना का शीर्षक या कवि खोजें...\" oninput=\"kcFilterAdmSahityaPoemsInPlace(this.value)\" /></div>" +
        "<div id=\"adm-sahitya-poems-list\" style=\"max-height:320px; overflow-y:auto;\">" + window.kcBuildAdmSahityaPoemsListHtml(qPmAdm) + "</div>" +
      "</div>";
  } else if (state.adminTab === "approvals") {
    var pPoems = state.pendingPoems || [];
    var pPoets = state.pendingPoets || [];
    contentHtml =
      "<div id=\"kc-admin-ugc-reports-box\" style=\"margin-bottom:14px;\"><div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;\"><h4 class=\"section-title\" style=\"margin:0;color:#D9264E;\">🚩 उपयोगकर्ता UGC रिपोर्ट्स (24 घंटे मॉडरेशन)</h4><button type=\"button\" class=\"sm-btn\" onclick=\"if(typeof kcLoadAdminUgcReports==='function')kcLoadAdminUgcReports(true)\">🔄 रिपोर्ट्स लोड करें</button></div><div id=\"kc-admin-ugc-reports-list\" style=\"font-size:12.5px;color:var(--text-muted);\">रिपोर्ट देखने हेतु ऊपर क्लिक करें या स्वतः लोड की प्रतीक्षा करें…</div></div>" +
      "<h4 class=\"section-title\">✅ लंबित प्रविष्टियाँ (" + (pPoems.length + pPoets.length) + ")</h4>" +
      (pPoems.map(function(pp) {
        return "<div class=\"pending-card\">" +
          "<div class=\"admin-item-title\">📜 " + esc(pp.title) + " <span class=\"mini-badge\">" + esc(pp.genre || "काव्य") + "</span></div>" +
          "<div class=\"pending-meta\"><span>✒️ " + esc(pp.poet) + "</span><span>📧 " + esc(pp.ownerEmail || "") + "</span></div>" +
          "<div class=\"pending-poem-preview\">" + esc(pp.content) + "</div>" +
          "<div class=\"pending-actions\">" +
            "<button type=\"button\" class=\"btn-approve\" onclick=\"approvePendingPoem(dec('" + arg(pp.id) + "'))\">✅ प्रकाशित करें</button>" +
            "<button type=\"button\" class=\"btn-reject\" onclick=\"rejectPendingPoem(dec('" + arg(pp.id) + "'))\">✕ अस्वीकृत</button>" +
          "</div></div>";
      }).join("")) +
      (pPoets.map(function(pt) {
        return "<div class=\"pending-card\">" +
          "<div class=\"admin-item-title\">✒️ कवि प्रोफ़ाइल: " + esc(pt.name) + "</div>" +
          "<div class=\"pending-meta\"><span>📍 " + esc(pt.city || "") + "</span><span>📧 " + esc(pt.ownerEmail || "") + "</span></div>" +
          "<div class=\"pending-actions\">" +
            "<button type=\"button\" class=\"btn-approve\" onclick=\"approvePendingPoet(dec('" + arg(pt.id) + "'))\">✅ स्वीकृत करें</button>" +
            "<button type=\"button\" class=\"btn-reject\" onclick=\"rejectPendingPoet(dec('" + arg(pt.id) + "'))\">✕ अस्वीकृत</button>" +
          "</div></div>";
      }).join("")) +
      ((!pPoems.length && !pPoets.length) ? "<div class=\"empty-box\">अभी कोई लंबित प्रविष्टि नहीं है ✓</div>" : "");
  } else if (state.adminTab === "messages") {
    contentHtml = "<h4 class=\"section-title\">✉️ सदस्य संवाद एवं संदेश (" + state.messages.length + ")</h4>" +
      (state.messages.length ? state.messages.map(function(m) {
        return "<div class=\"msg-bubble-card\">" +
          "<div style=\"display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;\"><strong>" + esc(m.senderName || m.senderEmail) + "</strong><span class=\"mini-badge\">" + esc(m.subject || "संदेश") + "</span></div>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:6px;\">" + esc(m.senderEmail || "") + " • " + formatTimeHi(m.createdAt) + "</div>" +
          "<div class=\"comment-body\">" + esc(m.message) + "</div>" +
          (m.adminReply ? ("<div class=\"admin-reply-box\"><strong>एडमिन उत्तर:</strong> " + esc(m.adminReply) + "</div>") : "") +
          "<div class=\"field\" style=\"margin-top:9px; margin-bottom:6px;\"><textarea id=\"reply-in-" + esc(m.id) + "\" placeholder=\"सदस्य को उत्तर लिखें...\" style=\"min-height:60px;\">" + esc(m.adminReply || "") + "</textarea></div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"replyToMemberMessage(dec('" + arg(m.id) + "'))\">💬 उत्तर भेजें</button>" +
            "<button type=\"button\" class=\"sm-btn del\" onclick=\"deleteMemberMessage(dec('" + arg(m.id) + "'))\">🗑️ हटाएँ</button>" +
          "</div>" +
        "</div>";
      }).join("") : "<div class=\"empty-box\">अभी कोई संदेश प्राप्त नहीं हुआ है।</div>");
  } else if (state.adminTab === "bhav_vault") {
    contentHtml = (typeof window.kcRenderAdminBhavVaultPanelHTML === "function")
      ? window.kcRenderAdminBhavVaultPanelHTML()
      : "<div class=\"empty-box\">भाव-चित्र कोष मॉड्यूल लोड हो रहा है…</div>";
    setTimeout(function() { if (typeof window.kcLoadAdminVaultCategory === "function") window.kcLoadAdminVaultCategory(window._kcAdminVaultCat || "__ALL__"); }, 30);
  } else if (state.adminTab === "poems") {
    var ep = state.editingPoemId ? state.poems.find(function(x) { return x.id === state.editingPoemId; }) : null;
    var poetNames = getAllPoetObjects().map(function(x) { return x.name; });
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (ep ? "✏️ रचना संपादित करें" : "➕ नई रचना प्रकाशित करें") + "</h4>" +
        "<div class=\"field\"><label>रचना का शीर्षक *</label><input id=\"f-poem-title\" value=\"" + esc(ep ? ep.title : "") + "\" placeholder=\"शीर्षक लिखें...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>कवि का नाम *</label><input id=\"f-poem-poet\" list=\"poet-datalist\" value=\"" + esc(ep ? ep.poet : "") + "\" placeholder=\"कवि चुनें या लिखें...\" /><datalist id=\"poet-datalist\">" + poetNames.map(function(n) { return "<option value=\"" + esc(n) + "\"></option>"; }).join("") + "</datalist></div>" +
          "<div class=\"field\"><label>विधा *</label><select id=\"f-poem-genre\">" + getAllGenres().map(function(g) { return "<option value=\"" + esc(g) + "\" " + (ep && ep.genre === g ? "selected" : "") + ">" + esc(g) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>रचना का मुख्य भाव (स्वतः भाव-चित्र हेतु)</label><select id=\"f-poem-mood\" onchange=\"if(window.kcOnPoemMoodChangedSyncGallery)kcOnPoemMoodChangedSyncGallery('adm',this.value)\">" + MOOD_OPTIONS.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + (ep && ep.mood === m.id ? "selected" : "") + ">" + esc(m.label) + "</option>"; }).join("") + "</select></div>" +
          "<div class=\"field\"><label>🌐 रचना की भाषा *</label><select id=\"f-poem-lang\">" + (typeof window.kcBuildPoemLanguageOptionsHTML === "function" ? window.kcBuildPoemLanguageOptionsHTML(ep ? (ep.language || "हिन्दी") : "हिन्दी") : "<option value=\"हिन्दी\">हिन्दी</option>") + "</select></div>" +
        "</div>" +
        "<div style=\"margin:6px 0 9px; padding:8px 11px; border-radius:11px; background:var(--gold-soft); border:1.5px dashed var(--gold); font-size:12.5px; font-weight:700; color:var(--primary);\">⚠️ विशेष निर्देश: मात्रापतन को ( ' ) चिन्ह से अवश्य दर्शाएँ। कविता बॉक्स में केवल कविता लिखें, शब्दार्थ नीचे अलग बॉक्स में दें।</div>" +
        "<div class=\"field\"><label>✍️ कविता फ़ॉन्ट शैली</label><select id=\"f-poem-font\">" + [["yatra","✨ यात्रा वन (सारस्वत काव्य लिपि)"],["tiro","📜 तिरो साहित्यिक (क्लासिक)"],["sahitya","📖 साहित्य ग्रंथ"],["rozha","🪔 रोज़ा भव्य"],["modern","🖋️ आधुनिक सुस्पष्ट"]].map(function(f) { var curF = (ep && ep.fontStyle) || "yatra"; return "<option value=\"" + f[0] + "\" " + (curF === f[0] ? "selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select></div>" +
        "<div class=\"field\"><label>संपूर्ण रचना *</label><textarea id=\"f-poem-content\" style=\"min-height:130px;\" placeholder=\"यहाँ केवल कविता लिखें (मात्रापतन को ' चिन्ह से दर्शाएँ)...\">" + esc(ep ? ep.content : "") + "</textarea></div>" +
        "<div class=\"field\"><label>📖 कठिन शब्दों के अर्थ (वैकल्पिक — कविता से पृथक दिखेगा)</label><textarea id=\"f-poem-glossary\" style=\"min-height:68px;\" placeholder=\"जैसे: ललाट = मस्तक • अजेय = जिसे जीता न जा सके (कविता के नीचे अलग शब्दकोश बॉक्स में दिखेगा)\">" + esc(ep ? (ep.glossary || "") : "") + "</textarea></div>" +
        (typeof window.kcRenderBhavGalleryPickerHtml === "function" ? window.kcRenderBhavGalleryPickerHtml("adm", ep ? window.kcGetPermanentCoverUrl(ep) : "", ep ? (ep.coverQuote || "") : "") : "") +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn primary\" onclick=\"savePoemForm()\">" + (ep ? "अपडेट करें" : "प्रकाशित करें") + "</button>" +
          (ep ? ("<button type=\"button\" class=\"action-btn\" onclick=\"state.editingPoemId=null; state.tempAdminPoemCover=''; renderAdminStudio()\">रद्द करें</button>") : "") +
        "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">प्रकाशित रचनाएँ</h4><span id=\"adm-poems-cnt\" class=\"mini-badge\">" + state.poems.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"रचना का शीर्षक, कवि या विधा खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-poems-list','adm-poems-cnt')\" /></div>" +
      "<div id=\"adm-poems-list\">" + state.poems.map(function(p) {
        var isPicked = sahityaIds.indexOf(p.id) !== -1;
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(p.title) + " <span class=\"mini-badge\">" + esc(p.genre) + "</span>" + (isPicked ? " <span class=\"mini-badge\">✦ चौपाल साहित्य</span>" : "") + "</div><div class=\"admin-item-sub\">✒️ " + esc(p.poet) + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"" + (isPicked ? "sm-btn del" : "sm-btn") + "\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(p.id) + "')); renderAdminStudio();\">" + (isPicked ? "चौपाल साहित्य से हटाएँ" : "+ चौपाल साहित्य") + "</button><button type=\"button\" class=\"sm-btn\" onclick=\"editPoem(dec('" + arg(p.id) + "'))\">संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deletePoem(dec('" + arg(p.id) + "'))\">हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "poets") {
    var ept = state.editingPoetId ? state.poets.find(function(x) { return x.id === state.editingPoetId; }) : null;
    var curPtPhoto = state.tempPoetPhoto || (ept ? ept.photo : "");
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (ept ? "✏️ कवि प्रोफ़ाइल संपादित करें" : "➕ नई कवि प्रोफ़ाइल जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>कवि चित्र अपलोड करें</label><div class=\"photo-preview-row\"><div class=\"photo-preview-thumb\" id=\"adm-poet-photo-prev\">" + (curPtPhoto ? ("<img src=\"" + curPtPhoto + "\">") : "✒️") + "</div><div style=\"flex:1;\"><input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempPoetPhoto', 'adm-poet-photo-prev', 360)\" />" + (curPtPhoto ? ("<button type=\"button\" class=\"sm-btn del\" style=\"margin-top:6px;\" onclick=\"state.tempPoetPhoto=''; state.tempPoetPhotoCleared=true; var _prv=document.getElementById('adm-poet-photo-prev'); if(_prv)_prv.innerHTML='✒️'; showToast('चित्र हटाने हेतु चिह्नित — नीचे अपडेट/सहेजें दबाएँ');\">चित्र हटाएँ</button>") : "") + "</div></div></div>" +
        "<div class=\"field\"><label>कवि का नाम *</label><input id=\"f-poet-name\" value=\"" + esc(ept ? ept.name : "") + "\" placeholder=\"कवि का पूरा नाम...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>लॉगिन ईमेल (ऑटो-सिंक हेतु)</label><input id=\"f-poet-email\" type=\"email\" value=\"" + esc(ept ? (ept.ownerEmail || ept.email || "") : "") + "\" placeholder=\"जैसे: name@gmail.com\" /></div>" +
          "<div class=\"field\"><label>मोबाइल नम्बर 🔒</label><input id=\"f-poet-mobile\" type=\"tel\" value=\"" + esc(ept ? (ept.mobile || "") : "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>जन्म तिथि</label><input id=\"f-poet-birth\" value=\"" + esc(ept ? ept.birth : "") + "\" placeholder=\"जैसे: 11 जनवरी 1987\" /></div>" +
          "<div class=\"field\"><label>पुण्यतिथि (यदि दिवंगत हों)</label><input id=\"f-poet-death\" value=\"" + esc(ept ? ept.death : "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
        "</div>" +
        buildLocationCascadeHTML("adm-birth", "जन्म स्थान", ept ? ept.birthPlace : "", ept ? ept.birthPlaceObj : null) +
        buildLocationCascadeHTML("adm-curr", "वर्तमान निवास स्थान", ept ? ept.city : "", ept ? ept.cityObj : null) +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>शिक्षा</label><input id=\"f-poet-edu\" value=\"" + esc(ept ? ept.education : "") + "\" placeholder=\"जैसे: एम.ए., पीएच.डी.\" /></div>" +
          "<div class=\"field\"><label>व्यवसाय / साहित्यिक भूमिका</label><input id=\"f-poet-occ\" value=\"" + esc(ept ? ept.occupation : "") + "\" placeholder=\"जैसे: कवि एवं गीतकार\" /></div>" +
        "</div>" +
        buildMultiGenreSelectorHTML("adm-poet", ept ? ept.mainGenres : "") +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>प्रकाशित कृतियाँ</label><input id=\"f-poet-pubs\" value=\"" + esc(ept ? ept.publications : "") + "\" /></div>" +
          "<div class=\"field\"><label>सम्मान एवं पुरस्कार</label><input id=\"f-poet-awards\" value=\"" + esc(ept ? ept.awards : "") + "\" /></div>" +
        "</div>" +
        "<div class=\"field\"><label>प्रतिनिधि पंक्तियाँ / दोहा</label><textarea id=\"f-poet-quote\" style=\"min-height:64px;\">" + esc(ept ? ept.quote : "") + "</textarea></div>" +
        "<div class=\"field\"><label>विशेष साहित्यिक परिचय</label><textarea id=\"f-poet-special\" placeholder=\"परिचय लिखें...\">" + esc(ept ? (ept.special || ept.bio || "") : "") + "</textarea></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-poet-hide-views\" style=\"width:auto;\" " + (ept && ept.hideViews ? "checked" : "") + " /> पाठक दृश्य संख्या (Views) छिपाएँ</label></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"savePoetForm()\">" + (ept ? "अपडेट करें" : "सहेजें") + "</button>" + (ept ? ("<button type=\"button\" class=\"action-btn\" onclick=\"state.editingPoetId=null; state.tempPoetPhoto=''; renderAdminStudio()\">रद्द करें</button>") : "") + "</div>" +
        (ept ? (
          "<div style=\"margin-top:12px; padding:11px 12px; border-radius:14px; background:rgba(198,146,44,0.12); border:1.5px solid var(--gold);\">" +
            "<div style=\"font-size:13px; font-weight:800; color:var(--primary); margin-bottom:4px;\">🔗 पुरानी मुख्य कवि प्रोफ़ाइल से जोड़ें / मर्ज करें (एडमिन विशेष)</div>" +
            "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">यदि <strong>" + esc(ept.name) + "</strong> किसी पहले से मौजूद कवि की डुप्लिकेट/नई लॉगिन प्रोफ़ाइल है, तो नीचे उनकी <strong>मुख्य पुरानी प्रोफ़ाइल</strong> चुनें — इनका ईमेल व रचनाएँ मुख्य प्रोफ़ाइल से जुड़ जाएँगी और यह डुप्लिकेट प्रोफ़ाइल हट जाएगी।</div>" +
            "<div style=\"display:flex; gap:7px; flex-wrap:wrap; align-items:center;\">" +
              "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 14px; font-size:12.5px;\" onclick=\"kcOpenAdminMergePoetModal(dec('" + arg(ept.id) + "'))\">🔗 मुख्य प्रोफ़ाइल चुनें व मर्ज करें</button>" +
            "</div>" +
          "</div>"
        ) : "") +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">सभी कवि व पंजीकृत सदस्य</h4><span id=\"adm-poets-cnt\" class=\"mini-badge\">" + (function(){ var s={}; (state.poets||[]).forEach(function(p){ if(p&&p.ownerEmail)s[String(p.ownerEmail).toLowerCase().trim()]=1; if(p&&Array.isArray(p.linkedEmails))p.linkedEmails.forEach(function(l){if(l)s[String(l).toLowerCase().trim()]=1;}); }); var ul=(state.socialUsers||[]).filter(function(u){ var e=String((u&&u.email)||"").toLowerCase().trim(); return e&&!s[e]; }).length; return (state.poets||[]).length + ul; })() + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"कवि का नाम या शहर खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-poets-list','adm-poets-cnt')\" /></div>" +
      "<div id=\"adm-poets-list\">" + state.poets.map(function(pt) {
        var normPp = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
        var inCs = Array.isArray(state.chaupalSahityaPoets) && state.chaupalSahityaPoets.some(function(x) { return normPp(x) === normPp(pt.name); });
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(pt.name) + (inCs ? " <span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">📖 चौपाल साहित्य</span>" : "") + "</div><div class=\"admin-item-sub\">📍 " + esc(pt.city || "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"" + (inCs ? "sm-btn del" : "btn-approve") + "\" style=\"padding:5px 9px;font-size:11.5px;\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); renderAdminStudio();}\">" + (inCs ? "📖 ✓ हटाएँ" : "📖 + साहित्य") + "</button><button type=\"button\" class=\"sm-btn\" onclick=\"startPromotePoetToAdmin(dec('" + arg(pt.id) + "'))\">👑 एडमिन</button><button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"kcOpenAdminMergePoetModal(dec('" + arg(pt.id) + "'))\">🔗 मर्ज</button><button type=\"button\" class=\"sm-btn\" onclick=\"editPoet(dec('" + arg(pt.id) + "'))\">संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deletePoet(dec('" + arg(pt.id) + "'))\">हटाएँ</button></div></div>";
      }).join("") + (function() {
        var poetEmSet = {};
        (state.poets || []).forEach(function(pt) {
          if (pt && pt.ownerEmail) poetEmSet[String(pt.ownerEmail).toLowerCase().trim()] = true;
          if (pt && Array.isArray(pt.linkedEmails)) pt.linkedEmails.forEach(function(le) { if (le) poetEmSet[String(le).toLowerCase().trim()] = true; });
        });
        var unlinkedUsers = (state.socialUsers || []).filter(function(u) {
          var emU = String((u && u.email) || "").toLowerCase().trim();
          return emU && !poetEmSet[emU];
        });
        if (!unlinkedUsers.length) return "";
        return unlinkedUsers.map(function(u) {
          var emU = String(u.email || "").toLowerCase().trim();
          var nmU = String(u.name || emU.split("@")[0]).trim();
          return "<div class=\"admin-list-item\" style=\"border:1.5px dashed var(--gold); background:rgba(247,220,139,0.10);\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">👤 " + esc(nmU) + " <span class=\"mini-badge\" style=\"background:#FEF3C7; color:#92400E;\">पंजीकृत सदस्य (प्रोफ़ाइल अधूरी)</span></div><div class=\"admin-item-sub\">📧 " + esc(emU) + (u.city ? (" • 📍 " + esc(u.city)) : "") + "</div></div><div style=\"display:flex; gap:5px; flex-wrap:wrap;\"><button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#7B1620,#B45309); color:#FFF9EC; border-color:var(--gold); font-weight:800;\" onclick=\"kcOpenAdminLinkUserToPoetModal(dec('" + arg(emU) + "'), dec('" + arg(nmU) + "'))\">🔗 पुरानी प्रोफ़ाइल से जोड़ें</button><button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); font-weight:800;\" onclick=\"if(window.kcPromoteSocialUserToPoet){kcPromoteSocialUserToPoet(dec('" + arg(emU) + "'), dec('" + arg(nmU) + "'), dec('" + arg(u.city || "") + "')); setTimeout(renderAdminStudio, 400);}\">✅ नई कवि प्रोफ़ाइल बनाएँ</button></div></div>";
        }).join("");
      })() + "</div>";
  } else if (state.adminTab === "admins") {
    var ead = state.editingAdminId ? state.admins.find(function(x) { return x.id === state.editingAdminId; }) : null;
    var curAdmPhoto = state.tempAdminPhoto || (ead ? ead.photo : "");
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (ead ? "✏️ एडमिन प्रोफ़ाइल संपादित करें" : "➕ नया एडमिन सदस्य जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>एडमिन चित्र अपलोड करें</label><div class=\"photo-preview-row\"><div class=\"photo-preview-thumb\" id=\"adm-member-photo-prev\">" + (curAdmPhoto ? ("<img src=\"" + curAdmPhoto + "\">") : "👑") + "</div><div style=\"flex:1;\"><input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempAdminPhoto', 'adm-member-photo-prev', 360)\" />" + (curAdmPhoto ? ("<button type=\"button\" class=\"sm-btn del\" style=\"margin-top:6px;\" onclick=\"state.tempAdminPhoto=''; state.tempAdminPhotoCleared=true; var _aprv=document.getElementById('adm-member-photo-prev'); if(_aprv)_aprv.innerHTML='👑'; showToast('चित्र हटाने हेतु चिह्नित — नीचे अपडेट/सहेजें दबाएँ');\">चित्र हटाएँ</button>") : "") + "</div></div></div>" +
        "<div class=\"field\"><label>नाम *</label><input id=\"f-adm-name\" value=\"" + esc(ead ? ead.name : "") + "\" placeholder=\"पूरा नाम...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>पद / दायित्व *</label><input id=\"f-adm-desig\" value=\"" + esc(ead ? ead.designation : "") + "\" placeholder=\"जैसे: संयोजक / संचालक\" /></div>" +
          "<div class=\"field\"><label>एडमिन ईमेल (लॉगिन हेतु)</label><input id=\"f-adm-email\" type=\"email\" value=\"" + esc(ead ? (ead.ownerEmail || "") : "") + "\" placeholder=\"email@example.com\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>शहर</label><input id=\"f-adm-city\" list=\"city-datalist\" value=\"" + esc(ead ? ead.city : "") + "\" /></div>" +
          "<div class=\"field\"><label>कार्यक्षेत्र / भूमिका</label><input id=\"f-adm-role\" value=\"" + esc(ead ? (ead.role || "") : "") + "\" /></div>" +
        "</div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveAdminMemberForm()\">" + (ead ? "अपडेट करें" : "सहेजें") + "</button>" + (ead ? ("<button type=\"button\" class=\"action-btn\" onclick=\"state.editingAdminId=null; state.tempAdminPhoto=''; state.tempAdminPhotoCleared=false; renderAdminStudio()\">रद्द करें</button>") : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">एडमिन मण्डल</h4><span id=\"adm-admins-cnt\" class=\"mini-badge\">" + state.admins.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"एडमिन का नाम, पद या शहर खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-admins-list','adm-admins-cnt')\" /></div>" +
      "<div id=\"adm-admins-list\">" + state.admins.map(function(a) {
        var _ap = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(null, a, a.ownerEmail || "") : (a.photo || ""); return "<div class=\"admin-list-item\"><div class=\"admin-item-info\" style=\"display:flex;align-items:center;gap:10px;\"><div style=\"width:38px;height:38px;border-radius:11px;overflow:hidden;border:1.5px solid var(--gold);background:linear-gradient(135deg,#7B1620,#C6922C);color:#FFF7E6;display:grid;place-items:center;font-weight:800;flex-shrink:0;\">" + (_ap ? ("<img src=\"" + _ap + "\" style=\"width:100%;height:100%;object-fit:cover;\" />") : esc(initials(a.name))) + "</div><div style=\"min-width:0;\"><div class=\"admin-item-title\">" + esc(a.name) + "</div><div class=\"admin-item-sub\">" + esc(a.designation) + " • " + esc(a.city || "") + "</div></div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"sm-btn\" onclick=\"editAdminMember(dec('" + arg(a.id) + "'))\">संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deleteAdminMember(dec('" + arg(a.id) + "'))\">हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "ebooks") {
    var eeb = state.editingEbookId ? state.ebooks.find(function(x) { return x.id === state.editingEbookId; }) : null;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (eeb ? "✏️ पुस्तक विवरण संपादित करें" : "📚 नई पुस्तक / पीडीएफ ई-बुक जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>पुस्तक का शीर्षक *</label><input id=\"f-eb-title\" value=\"" + esc(eeb ? (eeb.title || "") : "") + "\" placeholder=\"पुस्तक का नाम...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>लेखक / संपादक *</label><input id=\"f-eb-author\" value=\"" + esc(eeb ? (eeb.author || "") : "") + "\" placeholder=\"लेखक या संपादक का नाम...\" /></div>" +
          "<div class=\"field\"><label>श्रेणी</label><select id=\"f-eb-cat\">" + EBOOK_CATEGORY_OPTIONS.map(function(c) { return "<option value=\"" + esc(c) + "\" " + (eeb && eeb.category === c ? "selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        "<div class=\"field\"><label>PDF फ़ाइल अपलोड करें (अधिकतम 100 MB" + (eeb ? " — नया PDF बदलने हेतु वैकल्पिक" : "") + ")</label><input type=\"file\" accept=\"application/pdf,.pdf\" onchange=\"handlePdfUpload(this)\" /><div id=\"pdf-file-status\" style=\"font-size:12px; color:var(--primary); margin-top:4px;\">" + (eeb && (eeb.hasUniversalPdf || eeb.hasLocalPdf) ? "✅ वर्तमान PDF सुरक्षित है" : "") + "</div></div>" +
        "<div class=\"field\"><label>या PDF / Drive वेब लिंक (वैकल्पिक)</label><input id=\"f-eb-link\" value=\"" + esc(eeb ? (eeb.link || "") : "") + "\" placeholder=\"https://...\" /></div>" +
        "<div class=\"field\"><label>विवरण</label><textarea id=\"f-eb-desc\">" + esc(eeb ? (eeb.description || "") : "") + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveEbookForm()\">" + (eeb ? "💾 पुस्तक अपडेट करें" : "📚 पुस्तक जोड़ें") + "</button>" + (eeb ? "<button type=\"button\" class=\"action-btn\" onclick=\"state.editingEbookId=null; renderAdminStudio()\">रद्द करें</button>" : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">पुस्तक लाइब्रेरी</h4><span id=\"adm-ebooks-cnt\" class=\"mini-badge\">" + state.ebooks.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"पुस्तक या लेखक खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-ebooks-list','adm-ebooks-cnt')\" /></div>" +
      "<div id=\"adm-ebooks-list\">" + state.ebooks.map(function(b) {
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(b.title) + "</div><div class=\"admin-item-sub\">" + esc(b.author) + (b.category ? (" • " + esc(b.category)) : "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"sm-btn\" onclick=\"closeModal('admin-modal'); openPdfReader(dec('" + arg(b.id) + "'))\">📖 पढ़ें</button><button type=\"button\" class=\"sm-btn\" onclick=\"editEbook(dec('" + arg(b.id) + "'))\">✏️ एडिट</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deleteEbook(dec('" + arg(b.id) + "'))\">🗑️ हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "events") {
    var eev = state.editingEventId ? state.events.find(function(x) { return x.id === state.editingEventId; }) : null;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (eev ? "✏️ कार्यक्रम संपादित करें" : "📅 नया कार्यक्रम जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>कार्यक्रम का नाम *</label><input id=\"f-evt-title\" value=\"" + esc(eev ? eev.title : "") + "\" placeholder=\"जैसे: मासिक काव्य गोष्ठी...\" /></div>" +
        "<div class=\"two-fields\"><div class=\"field\"><label>तिथि</label><input id=\"f-evt-date\" value=\"" + esc(eev ? (eev.date || "") : "") + "\" placeholder=\"जैसे: 15 दिसम्बर 2026\" /></div><div class=\"field\"><label>समय</label><input id=\"f-evt-time\" value=\"" + esc(eev ? (eev.time || "") : "") + "\" placeholder=\"जैसे: रात्रि 8:00 बजे\" /></div></div>" +
        "<div class=\"field\"><label>विवरण</label><textarea id=\"f-evt-desc\">" + esc(eev ? (eev.description || "") : "") + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveEventForm()\">" + (eev ? "💾 कार्यक्रम अपडेट करें" : "📅 कार्यक्रम जोड़ें") + "</button>" + (eev ? "<button type=\"button\" class=\"action-btn\" onclick=\"state.editingEventId=null; renderAdminStudio()\">रद्द करें</button>" : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">आगामी व विगत कार्यक्रम</h4><span id=\"adm-events-cnt\" class=\"mini-badge\">" + state.events.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"कार्यक्रम खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-events-list','adm-events-cnt')\" /></div>" +
      "<div id=\"adm-events-list\">" + state.events.map(function(ev) {
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(ev.title) + "</div><div class=\"admin-item-sub\">" + esc(ev.date || "") + " • " + esc(ev.time || "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"sm-btn\" onclick=\"editEvent(dec('" + arg(ev.id) + "'))\">✏️ संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deleteEvent(dec('" + arg(ev.id) + "'))\">🗑️ हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "videos") {
    var evd = state.editingVideoId ? state.videos.find(function(x) { return x.id === state.editingVideoId; }) : null;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (evd ? "✏️ वीडियो संपादित करें" : "🎬 नया वीडियो / YouTube / Facebook लिंक जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>शीर्षक *</label><input id=\"f-vid-title\" value=\"" + esc(evd ? (evd.title || "") : "") + "\" placeholder=\"जैसे: काव्य चौपाल सजीव गोष्ठी...\" /></div>" +
        "<div class=\"field\"><label>YouTube / Facebook वीडियो-रील / Drive / MP4 लिंक</label><input id=\"f-vid-url\" type=\"url\" value=\"" + esc(evd ? (evd.url || "") : "") + "\" placeholder=\"https://youtu.be/... या https://www.facebook.com/.../videos/... या /reel/...\" /></div>" +
        "<div class=\"field\"><label>या फ़ोन गैलरी से सीधा वीडियो फ़ाइल अपलोड करें (वैकल्पिक)</label><input id=\"f-vid-file\" type=\"file\" accept=\"video/*\" onchange=\"kcHandleAdminVideoFilePick(this)\" /><div id=\"f-vid-file-status\" style=\"font-size:11.5px; color:var(--primary); margin-top:4px;\">" + (state.tempAdminVideoFile ? ("✅ फ़ाइल चयनित: " + esc(state.tempAdminVideoFile.name)) : "") + "</div></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>कवि / प्रस्तुतकर्ता</label><input id=\"f-vid-poet\" value=\"" + esc(evd ? (evd.lowerThirdPoet || "") : "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
          "<div class=\"field\"><label>श्रेणी</label><select id=\"f-vid-cat\">" +
            ["वीडियो", "📺 यूट्यूब वीडियो", "📘 फेसबुक वीडियो", "🎙️ स्टूडियो रिकॉर्डिंग", "सजीव प्रसारण संग्रह", "कवि सम्मेलन", "चौपाल कार्यशाला"].map(function(ct) {
              return "<option value=\"" + esc(ct) + "\" " + (evd && evd.category === ct ? "selected" : "") + ">" + esc(ct) + "</option>";
            }).join("") +
          "</select></div>" +
        "</div>" +
        "<div class=\"field\"><label>विवरण</label><textarea id=\"f-vid-desc\">" + esc(evd ? (evd.description || evd.desc || "") : "") + "</textarea></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-vid-islive\" style=\"width:auto;\" " + (evd && evd.isLive ? "checked" : "") + " /> 🔴 इसे ‘अभी लाइव’ के रूप में होम पर दिखाएँ</label></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveVideoForm()\">" + (evd ? "💾 वीडियो अपडेट करें" : "🎬 वीडियो जोड़ें") + "</button>" + (evd ? "<button type=\"button\" class=\"action-btn\" onclick=\"state.editingVideoId=null; state.tempAdminVideoFile=null; renderAdminStudio()\">रद्द करें</button>" : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">वीडियो व लाइव संग्रह</h4><span id=\"adm-videos-cnt\" class=\"mini-badge\">" + state.videos.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"वीडियो शीर्षक या कवि खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-videos-list','adm-videos-cnt')\" /></div>" +
      "<div id=\"adm-videos-list\">" + state.videos.map(function(v) {
        var isFbV = window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(v.url || "");
        var isYtV = typeof extractYouTubeId === "function" && !!extractYouTubeId(v.url || "");
        var isDlV = !isYtV && !isFbV && (v.hasLocalBlob || v.cloudMode === "storage" || v.cloudMode === "firestore_chunks" || (v.url && (v.url.indexOf("firebasestorage") !== -1 || /\.(mp4|webm|ogg|m4v)(\?|$)/i.test(v.url))));
        var tagTxt = v.isLive ? "🔴 LIVE" : (isFbV ? "📘 Facebook" : (isYtV ? "📺 YouTube" : "🎬 वीडियो"));
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + tagTxt + " • " + esc(v.title) + "</div><div class=\"admin-item-sub\">" + esc(v.lowerThirdPoet ? (v.lowerThirdPoet + " • ") : "") + esc((v.url || v.category || "").slice(0, 80)) + "</div></div><div class=\"admin-item-btns\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"closeModal('admin-modal'); openVideoPlayer(dec('" + arg(v.id) + "'))\">▶ चलाएँ</button>" +
          (isDlV ? ("<button type=\"button\" class=\"sm-btn\" onclick=\"kcs16DownloadVideoById('" + arg(v.id) + "')\">⬇️ सेव</button>") : "") +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"editVideo(dec('" + arg(v.id) + "'))\">✏️ एडिट</button>" +
          "<button type=\"button\" class=\"sm-btn del\" onclick=\"deleteVideo(dec('" + arg(v.id) + "'))\">🗑️ हटाएँ</button>" +
        "</div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "competition") {
    var c = state.competition || DEFAULT_COMPETITION;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">🏆 प्रतियोगिता विवरण</h4>" +
        "<div class=\"field\"><label>शीर्षक</label><input id=\"f-cmp-title\" value=\"" + esc(c.title) + "\" /></div>" +
        "<div class=\"two-fields\"><div class=\"field\"><label>प्रथम पुरस्कार</label><input id=\"f-cmp-p1\" value=\"" + esc(c.prize1) + "\" /></div><div class=\"field\"><label>द्वितीय पुरस्कार</label><input id=\"f-cmp-p2\" value=\"" + esc(c.prize2) + "\" /></div></div>" +
        "<div class=\"field\"><label>तृतीय पुरस्कार</label><input id=\"f-cmp-p3\" value=\"" + esc(c.prize3) + "\" /></div>" +
        "<button type=\"button\" class=\"action-btn primary\" onclick=\"saveCompetitionForm()\">प्रतियोगिता सहेजें</button>" +
      "</div>";
  } else if (state.adminTab === "settings") {
    var s = state.settings || DEFAULT_SETTINGS;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">⚙️ मंच सेटिंग्स</h4>" +
        "<div class=\"field\"><label>मंच लोगो अपलोड करें</label><div class=\"photo-preview-row\"><div class=\"photo-preview-thumb\" id=\"adm-logo-prev\">" + (s.logo ? ("<img src=\"" + esc(s.logo) + "\">") : "का") + "</div><div style=\"flex:1;\"><input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempLogoData', 'adm-logo-prev', 256, true)\" /></div></div></div>" +
        "<div class=\"field\"><label>ऐप का नाम</label><input id=\"f-set-name\" value=\"" + esc(s.appName) + "\" /></div>" +
        "<div class=\"field\"><label>ऐप / Play Store / वेबसाइट लिंक (WhatsApp व कार्ड शेयर में स्वतः जुड़ेगा)</label><input id=\"f-set-app-url\" type=\"url\" value=\"" + esc(s.appShareUrl || "https://kavya-chaupal.web.app") + "\" placeholder=\"https://play.google.com/store/apps/details?id=com.kavyachaupal.app\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>मुख्य एडमिन ईमेल</label><input id=\"f-set-adm-email\" type=\"email\" value=\"" + esc(s.adminEmail || "") + "\" /></div>" +
          "<div class=\"field\"><label>एडमिन पिन</label><input id=\"f-set-pin\" value=\"" + esc(s.adminPin || "1234") + "\" /></div>" +
        "</div>" +
        "<div class=\"field\" style=\"padding:10px 12px; border-radius:12px; background:var(--gold-soft); border:1.5px solid var(--gold);\"><label style=\"margin:0 0 3px;\">✨ काव्य चौपाल न्यूरो-AI v14.0 एवं काव्य-दृष्टि कवर इंजन</label><div style=\"font-size:12px; color:var(--text);\">100% मुफ़्त • असीमित • बिना किसी API Key सीमा के स्वतः सक्रिय ✓</div></div>" +
        "<div class=\"field\"><label>Firebase Web Push VAPID Key (बंद ऐप पर भी कॉल व नोटिफिकेशन हेतु)</label><input id=\"f-set-fcm-vapid\" value=\"" + esc(s.fcmVapidKey || "") + "\" placeholder=\"Firebase Console > Project Settings > Cloud Messaging > Web Push Key\" /></div>" +
        "<div class=\"field\" style=\"padding:11px 12px; border-radius:14px; background:rgba(21,128,61,0.08); border:1.5px solid #16A34A;\">" +
          "<label style=\"color:#15803D;\">🚀 लाइफटाइम फ्री पुश सर्वर URL (Cloudflare Worker — ₹0 चार्ज, बिना Blaze प्लान)</label>" +
          "<input id=\"f-set-push-webhook\" value=\"" + esc(s.pushWebhookUrl || "") + "\" placeholder=\"https://kavya-chaupal-push.yourname.workers.dev\" />" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:5px; line-height:1.45;\">यहाँ एक बार अपना मुफ़्त Cloudflare Worker URL सेव करते ही सभी यूज़र्स के बंद फ़ोन में व्हाट्सऐप जैसी कॉल घंटी व नोटिफिकेशन चालू हो जाएँगे।</div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcTestFreePushServer()\">🧪 फ्री पुश सर्वर टेस्ट करें</button>" +
          "</div>" +
        "</div>" +
        "<div class=\"field\" style=\"padding:12px; border-radius:14px; background:rgba(204,132,12,0.10); border:1.5px solid var(--gold);\">" +
          "<label style=\"color:var(--primary);\">☁️ मल्टी-GB फ्री क्लाउड स्टोरेज वॉल्ट (25 GB Cloudinary — बिना कार्ड • या 10 GB Cloudflare R2)</label>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">यहाँ एक बार मुफ़्त Cloudinary विवरण सेव करते ही सभी <strong>वीडियो, PDF पुस्तकें, स्वर-सभा रिकॉर्डिंग व कस्टम कवर</strong> सीधे 25 GB फ्री CDN पर सेव होंगे — Firebase का 1 GB स्टोरेज केवल कविताओं के टेक्स्ट (5 लाख+ रचनाएँ) के लिए बचा रहेगा!</div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Cloudinary #1 Cloud Name (25 GB)</label><input id=\"f-set-cld-name\" value=\"" + esc(s.cloudinaryCloudName || "") + "\" placeholder=\"जैसे: kavyachaupal\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Preset #1 (Unsigned)</label><input id=\"f-set-cld-preset\" value=\"" + esc(s.cloudinaryUploadPreset || "") + "\" placeholder=\"जैसे: kc_free_media\" /></div>" +
          "</div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">बैकअप Cloudinary #2 (+25 GB वैकल्पिक)</label><input id=\"f-set-cld-name2\" value=\"" + esc(s.cloudinaryBackupName || "") + "\" placeholder=\"खाता #1 भरने पर स्वतः चलेगा\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Preset #2 (Unsigned)</label><input id=\"f-set-cld-preset2\" value=\"" + esc(s.cloudinaryBackupPreset || "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
          "</div>" +
          "<label style=\"display:flex; align-items:center; gap:7px; font-size:12px; color:var(--text); margin:6px 0 8px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-set-r2-enabled\" " + (s.r2MediaEnabled ? "checked" : "") + " style=\"width:auto;\" /> <span>Cloudflare R2 (10 GB फ्री) इस्तेमाल करें (यदि Worker में <code>KC_MEDIA_BUCKET</code> जुड़ा हो)</span></label>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcTestFreeMediaVault()\">🧪 फ्री स्टोरेज जाँचें</button>" +
            "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 12px; font-size:12px; border-color:var(--gold);\" onclick=\"kcReclaimFirestoreBloat()\">🧹 पुराना Firestore स्टोरेज खाली करें</button>" +
          "</div>" +
          "<div id=\"kc-storage-diag-result\" style=\"display:none; margin-top:10px; padding:10px 12px; border-radius:12px; background:var(--bg); border:1.5px solid var(--gold);\"></div>" +
        "</div>" +
        "<div class=\"field\" style=\"padding:12px; border-radius:14px; background:rgba(123,22,32,0.06); border:1.5px solid var(--gold);\">" +
          "<label style=\"color:var(--primary);\">🎨 लाइफटाइम फ़्री AI भाव-चित्र इंजन (अधिकतम क्षमता • बिना कार्ड)</label>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">Cloudflare (10,000/दिन) के साथ <strong>Hugging Face फ़्री FLUX टोकन</strong> व <strong>AI Horde फ़्री बैकअप</strong> जोड़ें (कॉमा से कई फ़्री टोकन जोड़ सकते हैं)। एक बार चित्र बनते ही स्थायी सेव हो जाता है — दोबारा कोटा नहीं कटता।</div>" +
          "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Hugging Face फ़्री Token(s) (बिना कार्ड — कई टोकन कॉमा से जोड़ें)</label><input id=\"f-set-hf-tokens\" value=\"" + esc(s.hfApiTokens || "") + "\" placeholder=\"hf_xxxx1, hf_xxxx2 (वैकल्पिक — असीमित बैकअप हेतु)\" /></div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Groq फ़्री Key (14,400 हिंदी दृश्य-विश्लेषण/दिन)</label><input id=\"f-set-groq-key\" value=\"" + esc(s.groqApiKey || "") + "\" placeholder=\"gsk_xxxx (वैकल्पिक)\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">AI Horde फ़्री Key (खाली होने पर भी फ़्री चलता है)</label><input id=\"f-set-horde-key\" value=\"" + esc(s.hordeApiKey || "") + "\" placeholder=\"0000000000 (स्वतः फ़्री)\" /></div>" +
          "</div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:4px;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcAdminBatchGenerateBhavArt(15)\">✨ 15 पुरानी कविताओं के स्थायी AI चित्र बनाएँ</button>" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcStopAdminBatchBhavArt()\">⏹️ रोकें</button>" +
          "</div>" +
          "<div id=\"kc-ai-batch-status\" style=\"display:none; margin-top:8px; padding:8px 10px; border-radius:10px; background:var(--bg); border:1px solid var(--gold); font-size:12px; line-height:1.5;\"></div>" +
        "</div>" +
        "<button type=\"button\" class=\"action-btn primary\" onclick=\"saveSettingsForm()\">सेटिंग्स सहेजें</button>" +
      "</div>";
  }

  var _pendCnt = (state.pendingPoems ? state.pendingPoems.length : 0) + (state.pendingPoets ? state.pendingPoets.length : 0);
  body.innerHTML =
    "<div class=\"kc-dropdown-hub-bar\" style=\"margin-bottom:12px;\">" +
      "<div class=\"kc-dropdown-hub-row\">" +
        "<span style=\"font-size:12.5px; font-weight:800; color:var(--primary);\">👑 एडमिन विभाग:</span>" +
        "<select id=\"kc-admin-tab-dropdown\" class=\"kc-dropdown-hub-select\" onchange=\"setAdminTab(this.value)\">" +
          "<optgroup label=\"📁 स्वीकृति एवं सदस्य संवाद\">" +
            "<option value=\"approvals\" " + (state.adminTab === "approvals" ? "selected" : "") + ">✅ लंबित स्वीकृतियाँ (" + _pendCnt + ")</option>" +
            "<option value=\"messages\" " + (state.adminTab === "messages" ? "selected" : "") + ">✉️ सदस्य संदेश व उत्तर</option>" +
          "</optgroup>" +
          "<optgroup label=\"📁 साहित्य एवं सदस्य प्रबंधन\">" +
            "<option value=\"sahitya_pick\" " + (state.adminTab === "sahitya_pick" ? "selected" : "") + ">📖 चौपाल चयनित साहित्य (" + sahityaIds.length + ")</option>" +
            "<option value=\"poems\" " + (state.adminTab === "poems" ? "selected" : "") + ">📜 सभी रचनाएँ संपादन</option>" +
            "<option value=\"poets\" " + (state.adminTab === "poets" ? "selected" : "") + ">✒️ कवि डायरेक्टरी प्रबंधन</option>" +
            "<option value=\"admins\" " + (state.adminTab === "admins" ? "selected" : "") + ">👑 एडमिन मण्डल</option>" +
          "</optgroup>" +
          "<optgroup label=\"📁 मंच, मीडिया एवं आयोजन\">" +
            "<option value=\"videos\" " + (state.adminTab === "videos" ? "selected" : "") + ">🎬 वीडियो व लाइव गैलरी</option>" +
            "<option value=\"events\" " + (state.adminTab === "events" ? "selected" : "") + ">📅 आगामी कार्यक्रम</option>" +
            "<option value=\"bhav_vault\" " + (state.adminTab === "bhav_vault" ? "selected" : "") + ">🖼️ स्थायी भाव-चित्र कोष (अपलोड पैनल)</option>" +
            "<option value=\"ebooks\" " + (state.adminTab === "ebooks" ? "selected" : "") + ">📚 ई-पुस्तक लाइब्रेरी</option>" +
            "<option value=\"competition\" " + (state.adminTab === "competition" ? "selected" : "") + ">🏆 काव्यपाठ प्रतियोगिता</option>" +
          "</optgroup>" +
          "<optgroup label=\"📁 लाइव निगरानी एवं ऐप सेटिंग्स\">" +
            "<option value=\"monitor\" " + (state.adminTab === "monitor" ? "selected" : "") + ">📊 लाइव निगरानी व विज़िटर</option>" +
            "<option value=\"settings\" " + (state.adminTab === "settings" ? "selected" : "") + ">⚙️ ऐप सेटिंग्स व स्टोरेज</option>" +
          "</optgroup>" +
        "</select>" +
      "</div>" +
      "<div class=\"admin-tabs\" style=\"padding-bottom:2px; margin-bottom:0; border-bottom:none;\">" +
        (_pendCnt > 0 || state.adminTab === "approvals" ? ("<button class=\"admin-tab-btn " + (state.adminTab === "approvals" ? "active" : "") + "\" onclick=\"setAdminTab('approvals')\">✅ स्वीकृतियाँ (" + _pendCnt + ")</button>") : "") +
        "<button class=\"admin-tab-btn " + (state.adminTab === "sahitya_pick" ? "active" : "") + "\" onclick=\"setAdminTab('sahitya_pick')\">📖 साहित्य (" + sahityaIds.length + ")</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "poems" ? "active" : "") + "\" onclick=\"setAdminTab('poems')\">📜 रचनाएँ</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "bhav_vault" ? "active" : "") + "\" onclick=\"setAdminTab('bhav_vault')\">🖼️ भाव-चित्र कोष</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "poets" ? "active" : "") + "\" onclick=\"setAdminTab('poets')\">✒️ कवि</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "settings" ? "active" : "") + "\" onclick=\"setAdminTab('settings')\">⚙️ सेटिंग्स</button>" +
      "</div>" +
    "</div>" + contentHtml;
}

function replyToMemberMessage(id) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var m = state.messages.find(function(x) { return x.id === id; });
  if (!m) return;
  var rep = ((document.getElementById("reply-in-" + id) || { value: "" }).value || "").trim();
  if (!rep) { showToast("कृपया उत्तर लिखें"); return; }
  m.adminReply = rep;
  m.repliedAt = Date.now();
  cloudSaveDoc("messages", id, m).then(function() {
    pushNotification(
      "एडमिन टीम का उत्तर प्राप्त हुआ 👑",
      "विषय (" + m.subject + "): " + (rep.length > 65 ? (rep.slice(0, 62) + "…") : rep),
      "reply",
      id,
      m.senderEmail || ""
    );
    renderAll();
    renderAdminStudio();
    showToast("उत्तर भेज दिया गया ✓");
  });
}

function deleteMemberMessage(id) {
  state.messages = state.messages.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("messages", id).then(function() { renderAll(); renderAdminStudio(); showToast("संदेश हटाया गया"); });
}

function kcPersistUploadedCoverToWorkerKv(poemId, dataUrl, poemObj) {
  if (!poemId || !dataUrl || String(dataUrl).indexOf("data:image/") !== 0) return Promise.resolve("");
  var wBase = (typeof window.kcGetWorkerBaseForBhavArt === "function")
    ? window.kcGetWorkerBaseForBhavArt()
    : ((typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev");
  return fetch(wBase + "/bhav-art/persist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ poemId: poemId, dataUrl: dataUrl })
  }).then(function(r) { return r.ok ? r.json().catch(function() { return null; }) : null; })
    .then(function(j) {
      if (j && j.ok && j.url && j.url.indexOf("http") === 0) {
        if (poemObj) {
          poemObj.customCover = j.url;
          poemObj.aiBhavImage = j.url;
          poemObj.bhavImage = j.url;
          poemObj.coverLocked = true;
          cloudSaveDoc("poems", poemId, poemObj).then(function() { try { renderAll(); } catch (eRa) {} }).catch(function() {});
        }
        return j.url;
      }
      return "";
    }).catch(function() { return ""; });
}

function savePoemForm() {
  try {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var tEl = document.getElementById("f-poem-title"); var pEl = document.getElementById("f-poem-poet");
    var gEl = document.getElementById("f-poem-genre"); var mEl = document.getElementById("f-poem-mood");
    var cEl = document.getElementById("f-poem-content");
    var title = tEl ? tEl.value.trim() : ""; var poet = pEl ? pEl.value.trim() : "";
    var genre = (gEl ? gEl.value.trim() : "") || "कविता";
    var mood = (mEl ? mEl.value.trim() : "") || detectPoemMood(cEl ? cEl.value : "");
    var content = cEl ? cEl.value.trim() : "";
    if (!title || !poet || !content) { showToast("शीर्षक, कवि और रचना भरें"); return; }
    var id = state.editingPoemId || ("poem_" + Date.now());
    var ex = (state.poems || []).find(function(x) { return x && x.id === id; });
    var pickedAdmCov = String(state.tempAdminPoemCover || "").trim();
    if (pickedAdmCov.indexOf("blob:") === 0) pickedAdmCov = "";
    var clearedAdmCov = !!state.tempAdminPoemCoverCleared && !pickedAdmCov;
    var pickedAdmIsData = pickedAdmCov.indexOf("data:image/") === 0;
    // STRICTLY read permanent HTTPS/uploaded cover — NEVER temporary disk blob: URL!
    var _exPermCov = ex ? window.kcGetPermanentCoverUrl(ex) : "";
    var keepCustomCover = !clearedAdmCov && !!(pickedAdmCov || _exPermCov);
    var _finalAdmUrl = clearedAdmCov ? "" : (pickedAdmCov || _exPermCov || "");
    var autoImg = "";
    try {
      autoImg = _finalAdmUrl ? (pickedAdmIsData ? "" : _finalAdmUrl) : generateAutoBhavImage({ id: id, title: title, poet: poet, genre: genre, mood: mood, content: content });
    } catch (eImg) { autoImg = ""; }

    var origOwnerEmail = (ex && (ex.ownerEmail || ex.email || ex.authorEmail)) || "";
    var origOwnerUid = (ex && ex.ownerUid) || "";
    var item = Object.assign({}, ex || {}, {
      customCover: clearedAdmCov ? "" : (_finalAdmUrl || ""),
      aiBhavImage: clearedAdmCov ? "" : ((_finalAdmUrl && _finalAdmUrl.indexOf("data:image/") !== 0) ? _finalAdmUrl : ((ex && ex.aiBhavImage && String(ex.aiBhavImage).indexOf("blob:") !== 0) ? ex.aiBhavImage : "")),
      isCustomUploadedCover: clearedAdmCov ? false : !!(pickedAdmCov || (ex && ex.isCustomUploadedCover) || _exPermCov),
      coverLocked: clearedAdmCov ? false : !!_finalAdmUrl,
      id: id,
      title: title,
      poet: poet,
      genre: genre,
      language: ((document.getElementById("f-poem-lang") || { value: "" }).value || (ex && ex.language) || "हिन्दी").trim(),
      mood: mood,
      fontStyle: ((document.getElementById("f-poem-font") || { value: "" }).value || (ex && ex.fontStyle) || "yatra"),
      bhavImage: clearedAdmCov ? autoImg : (autoImg || (ex && ex.bhavImage && String(ex.bhavImage).indexOf("blob:") !== 0 ? ex.bhavImage : "") || ""),
      content: content,
      glossary: ((document.getElementById("f-poem-glossary") || { value: "" }).value || "").trim(),
      coverQuote: ((document.getElementById("kc-cover-quote-adm") || { value: "" }).value || "").trim(),
      ownerEmail: origOwnerEmail,
      ownerUid: origOwnerUid,
      views: Number((ex && ex.views) || 0),
      daad: (ex && ex.daad) || { wah: 0, tali: 0, phool: 0 },
      createdAt: ex ? ex.createdAt : Date.now(),
      updatedAt: Date.now()
    });
    if (ex) state.poems = state.poems.map(function(x) { return x && x.id === id ? item : x; }); else state.poems.unshift(item);

    // INSTANT OPTIMISTIC UPDATE (Zero freeze / zero dead Update button!)
    state.editingPoemId = null;
    state.tempAdminPoemCover = "";
    state.tempAdminPoemCoverCleared = false;
    closeModal("admin-modal");
    try { renderAll(); } catch (eR) {}
    try { if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab(); } catch (eK) {}
    try { openReader(id); } catch (eRd) {}
    showToast(ex ? "⏳ रचना अपडेट हो रही है…" : "⏳ रचना प्रकाशित हो रही है…");

    cloudSaveDoc("poems", id, item).then(function(okCloud) {
      if (!ex) {
        pushNotification("📜 नई रचना प्रकाशित: “" + title + "”", poet + " (" + genre + " • " + mood + ")", "poem", id, "");
      } else {
        var edOwnerEm = kcResolvePoemOwnerEmail(item);
        if (edOwnerEm) {
          pushNotification("✏️ आपकी रचना में एडमिन संशोधन: “" + title + "”", "एडमिन मण्डल द्वारा आपकी रचना अद्यतन की गई है — देखने के लिए टैप करें।", "admin_edit", id, edOwnerEm);
        }
      }
      if (pickedAdmCov && pickedAdmCov.indexOf("data:image/") === 0) {
        var _ab = (typeof window.kcDataUrlToBlob === "function") ? window.kcDataUrlToBlob(pickedAdmCov) : null;
        var _upP = (_ab && typeof window.kcUploadToFreeMediaVault === "function")
          ? window.kcUploadToFreeMediaVault(_ab, "kavya_chaupal/covers", id + ".jpg").catch(function() { return null; })
          : Promise.resolve(null);
        _upP.then(function(r) {
          if (r && r.url) { item.customCover = r.url; item.bhavImage = r.url; item.aiBhavImage = r.url; cloudSaveDoc("poems", id, item).catch(function() {}); }
          else { kcPersistUploadedCoverToWorkerKv(id, pickedAdmCov, item); }
        });
      } else if (!keepCustomCover && typeof window.kcGenerateTrueAiBhavCover === "function") {
        setTimeout(function() { window.kcGenerateTrueAiBhavCover(id, { silent: true }); }, 350);
      }
      try { renderAll(); } catch (eR2) {}
      showToast(okCloud
        ? (ex ? "✅ रचना सफलतापूर्वक क्लाउड पर अपडेट हो गई ✨" : "✅ रचना व भाव-चित्र प्रकाशित हुए ✨")
        : "💾 रचना फ़ोन में अपडेट हुई — नेट मिलते ही क्लाउड सिंक होगा ✓");
    });
  } catch (errSp) {
    console.error("savePoemForm error:", errSp);
    showToast("⚠️ अपडेट त्रुटि: " + String((errSp && errSp.message) || "कृपया पुनः प्रयास करें"));
  }
}
function editPoem(id) {
  state.adminTab = "poems";
  state.editingPoemId = id;
  state.tempAdminPoemCover = ""; state.tempAdminPoemCoverCleared = false;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deletePoem(id) {
  var _p = (state.poems || []).find(function(x) { return x && x.id === id; });
  var _t = _p && _p.title ? ("“" + _p.title + "”") : "इस रचना";
  window.kcConfirmAction("🗑️ रचना हटाएँ", "क्या आप " + _t + " को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    state.poems = (state.poems || []).filter(function(x) { return x && x.id !== id; });
    renderAll();
    if (typeof renderKavyaKoshTab === "function") try { renderKavyaKoshTab(); } catch (e) {}
    if (typeof renderAdminStudio === "function" && document.getElementById("admin-modal") && document.getElementById("admin-modal").classList.contains("open")) renderAdminStudio();
    cloudDeleteDoc("poems", id).then(function() {
      if (typeof showToast === "function") showToast("🗑️ रचना स्थायी रूप से हटाई गई ✓");
      renderAll();
    }).catch(function() { if (typeof showToast === "function") showToast("⚠️ क्लाउड से हटाने में त्रुटि"); });
  });
}

function syncPoetToLinkedAdmin(poetObj) {
  if (!poetObj) return;
  var pName = (poetObj.name || "").trim();
  var pEmail = (poetObj.ownerEmail || "").toLowerCase().trim();
  var bioSummary = [
    poetObj.occupation ? ("भूमिका: " + poetObj.occupation) : "",
    poetObj.mainGenres ? ("मुख्य विधा: " + poetObj.mainGenres) : "",
    poetObj.special || poetObj.bio || ""
  ].filter(Boolean).join(" • ");

  state.admins.forEach(function(adm) {
    var admEmail = (adm.ownerEmail || "").toLowerCase().trim();
    var isMatch = (adm.linkedPoetId && adm.linkedPoetId === poetObj.id) ||
      (pEmail && admEmail && admEmail === pEmail) ||
      (pName && (adm.name || "").trim() === pName);
    if (isMatch) {
      adm.name = pName || adm.name;
      adm.city = poetObj.city || adm.city || "";
      if (poetObj.photo) adm.photo = poetObj.photo;
      if (bioSummary) adm.bio = bioSummary;
      if (pEmail) adm.ownerEmail = pEmail;
      adm.linkedPoetId = poetObj.id;
      cloudSaveDoc("admins", adm.id, adm);
    }
  });
}

function savePoetForm() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var nEl = document.getElementById("f-poet-name");
  var name = nEl ? nEl.value.trim() : ""; if (!name) { showToast("कवि का नाम लिखें"); return; }
  var id = state.editingPoetId || ("poet_" + Date.now());
  var ex = state.poets.find(function(x) { return x.id === id; }) || {};
  var oldName = ex.name || "";
  var birthLoc = readLocationCascadeValue("adm-birth");
  var currLoc = readLocationCascadeValue("adm-curr");
  var photoCleared = !!state.tempPoetPhotoCleared;
  var finalPhoto = photoCleared ? "" : (state.tempPoetPhoto || ex.photo || "");
  var item = Object.assign({}, ex, {
    id: id, name: name, ownerEmail: (document.getElementById("f-poet-email") ? document.getElementById("f-poet-email").value.trim().toLowerCase() : (ex.ownerEmail || "")),
    mobile: (document.getElementById("f-poet-mobile") ? document.getElementById("f-poet-mobile").value.trim() : (ex.mobile || "")),
    birth: (document.getElementById("f-poet-birth") || { value: "" }).value.trim(),
    death: (document.getElementById("f-poet-death") || { value: "" }).value.trim(),
    birthPlace: birthLoc.formatted,
    birthPlaceObj: birthLoc.obj,
    city: currLoc.formatted || ex.city || "",
    cityObj: currLoc.obj,
    education: (document.getElementById("f-poet-edu") || { value: "" }).value.trim(),
    occupation: (document.getElementById("f-poet-occ") || { value: "" }).value.trim(),
    mainGenres: readMultiGenreSelectorValue("adm-poet"),
    publications: (document.getElementById("f-poet-pubs") || { value: "" }).value.trim(),
    awards: (document.getElementById("f-poet-awards") || { value: "" }).value.trim(),
    quote: (document.getElementById("f-poet-quote") || { value: "" }).value.trim(),
    special: (document.getElementById("f-poet-special") || { value: "" }).value.trim(),
    photo: finalPhoto,
    _photoExplicitlyCleared: photoCleared,
    bio: ex.bio || "",
    views: Number(ex.views || 0),
    joinedAt: Number(ex.joinedAt || ex.createdAt || Date.now()),
    createdAt: Number(ex.createdAt || Date.now()),
    hideViews: !!((document.getElementById("f-poet-hide-views") || { checked: false }).checked),
    updatedAt: Date.now()
  });
  var existed = state.poets.some(function(x) { return x.id === id; });
  if (existed) {
    state.poets = state.poets.map(function(x) { return x.id === id ? item : x; });
    if (oldName && oldName !== name) {
      state.poems.forEach(function(pm) {
        if ((pm.poet || "").trim() === oldName.trim()) {
          pm.poet = name;
          cloudSaveDoc("poems", pm.id, pm);
        }
      });
    }
  } else {
    state.poets.push(item);
  }
  syncPoetToLinkedAdmin(item);
  cloudSaveDoc("poets", id, item).then(function() {
    state.editingPoetId = null;
    state.tempPoetPhoto = "";
    state.tempPoetPhotoCleared = false;
    var pdv = document.getElementById("poet-detail-view");
    if (pdv && pdv.style.display !== "none" && typeof renderPoetDetail === "function") {
      try { renderPoetDetail(name); } catch (e) {}
    }
    if (existed && item.ownerEmail) {
      pushNotification("✏️ आपकी कवि प्रोफ़ाइल अद्यतन हुई", "एडमिन मण्डल ने आपकी कवि प्रोफ़ाइल संपादित की है — देखने के लिए टैप करें।", "poet_profile", item.name, item.ownerEmail);
    }
    renderAll();
    renderAdminStudio();
    showToast("कवि परिचय व चित्र (व संबद्ध एडमिन प्रोफ़ाइल) सहेजे गए ✨");
  });
}
function editPoet(id) {
  state.adminTab = "poets";
  state.editingPoetId = id;
  state.tempPoetPhoto = "";
  state.tempPoetPhotoCleared = false;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}

// ==================== v77 ADMIN PROFILE LINK & DUPLICATE MERGE ENGINE (ADMIN-ONLY) ====================
window.kcOpenAdminLinkUserToPoetModal = function(memberEmail, memberName) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) {
    showToast("🔒 यह सुविधा केवल सत्यापित एडमिन के लिए है");
    return;
  }
  var em = String(memberEmail || "").toLowerCase().trim();
  if (!em) { showToast("ईमेल उपलब्ध नहीं है"); return; }
  var old = document.getElementById("kc-adm-link-poet-modal");
  if (old) old.remove();

  var ov = document.createElement("div");
  ov.id = "kc-adm-link-poet-modal";
  ov.className = "modal-overlay open";
  ov.style.zIndex = "999996";
  ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
  ov.innerHTML =
    "<div class=\"modal-sheet\" style=\"max-width:560px;\">" +
      "<div class=\"modal-head\">" +
        "<h3 class=\"modal-title\">🔗 पुरानी मुख्य प्रोफ़ाइल से जोड़ें</h3>" +
        "<button type=\"button\" class=\"close-btn\" onclick=\"document.getElementById('kc-adm-link-poet-modal').remove()\">✕</button>" +
      "</div>" +
      "<div class=\"modal-body\" style=\"text-align:left;\">" +
        "<div style=\"padding:9px 11px; border-radius:12px; background:var(--gold-soft); border:1px solid var(--gold); font-size:12.5px; margin-bottom:10px;\">" +
          "<strong>सदस्य:</strong> " + esc(memberName || em) + "<br/><strong>लॉगिन ईमेल:</strong> " + esc(em) +
        "</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input id=\"kc-adm-link-search\" type=\"search\" placeholder=\"मुख्य कवि का नाम या शहर खोजें (हिंदी या English)…\" autocomplete=\"off\" /></div>" +
        "<div id=\"kc-adm-link-list\" style=\"max-height:52vh; overflow-y:auto;\"></div>" +
      "</div>" +
    "</div>";
  document.body.appendChild(ov);

  var inp = document.getElementById("kc-adm-link-search");
  var listBox = document.getElementById("kc-adm-link-list");
  var renderMatches = function() {
    var q = String((inp && inp.value) || "").trim();
    var pts = (state.poets || []).filter(function(pt) {
      if (!pt || !pt.id) return false;
      if (!q) return true;
      var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.ownerEmail || "") + " " + (pt.email || "");
      return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
    }).slice(0, 60);
    if (!pts.length) { listBox.innerHTML = "<div class=\"empty-box\">कोई मिलान कवि प्रोफ़ाइल नहीं मिली।</div>"; return; }
    listBox.innerHTML = pts.map(function(pt) {
      var curEm = pt.ownerEmail || pt.email || "";
      return "<div class=\"admin-list-item\" style=\"margin-bottom:7px;\">" +
        "<div class=\"admin-item-info\">" +
          "<div class=\"admin-item-title\">✒️ " + esc(pt.name) + "</div>" +
          "<div class=\"admin-item-sub\">" + (pt.city ? ("📍 " + esc(pt.city) + " • ") : "") + (curEm ? ("📧 " + esc(curEm)) : "🔓 अभी कोई ईमेल लिंक नहीं") + "</div>" +
        "</div>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#7B1620,#B45309); color:#FFF9EC; border-color:var(--gold); font-weight:800;\" onclick=\"kcAdminLinkEmailToMainPoet(dec('" + arg(em) + "'), dec('" + arg(pt.id) + "'))\">🔗 जोड़ें</button>" +
      "</div>";
    }).join("");
  };
  if (inp) { inp.addEventListener("input", renderMatches); renderMatches(); setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60); }
};

window.kcAdminLinkEmailToMainPoet = function(memberEmail, targetPoetId) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) return;
  var em = String(memberEmail || "").toLowerCase().trim();
  var pt = (state.poets || []).find(function(x) { return x && x.id === targetPoetId; });
  if (!em || !pt) { showToast("प्रोफ़ाइल या ईमेल नहीं मिला"); return; }

  window.kcConfirmAction(
    "🔗 प्रोफ़ाइल लिंक पुष्टि",
    "क्या आप ईमेल “" + em + "” को मुख्य कवि प्रोफ़ाइल “" + pt.name + "” से स्थायी रूप से जोड़ना चाहते हैं?",
    "🔗 हाँ, लिंक करें",
    function() {
      var linked = Array.isArray(pt.linkedEmails) ? pt.linkedEmails.map(function(x) { return String(x || "").toLowerCase().trim(); }).filter(Boolean) : [];
      if (!pt.ownerEmail) {
        pt.ownerEmail = em;
      } else if (String(pt.ownerEmail).toLowerCase().trim() !== em && linked.indexOf(em) === -1) {
        linked.push(em);
      }
      pt.linkedEmails = linked;
      pt.updatedAt = Date.now();

      var saves = [cloudSaveDoc("poets", pt.id, pt)];
      var su = (state.socialUsers || []).find(function(u) { return u && String(u.email || "").toLowerCase().trim() === em; });
      if (su && su.id) {
        su.name = pt.name || su.name;
        if (pt.photo) su.photo = pt.photo;
        if (pt.city) su.city = pt.city;
        su.linkedPoetId = pt.id;
        su.updatedAt = Date.now();
        saves.push(cloudSaveDoc("social_users", su.id, su));
      }
      if (typeof syncPoetToLinkedAdmin === "function") syncPoetToLinkedAdmin(pt);
      Promise.all(saves).then(function() {
        var m = document.getElementById("kc-adm-link-poet-modal");
        if (m) m.remove();
        renderAll();
        renderAdminStudio();
        showToast("✅ ईमेल (" + em + ") को “" + pt.name + "” से सफलतापूर्वक लिंक कर दिया गया ✓");
      });
    }
  );
};

window.kcOpenAdminMergePoetModal = function(sourcePoetId) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) {
    showToast("🔒 यह सुविधा केवल सत्यापित एडमिन के लिए है");
    return;
  }
  var src = (state.poets || []).find(function(x) { return x && x.id === sourcePoetId; });
  if (!src) { showToast("स्रोत प्रोफ़ाइल नहीं मिली"); return; }
  var old = document.getElementById("kc-adm-merge-poet-modal");
  if (old) old.remove();

  var srcEm = String(src.ownerEmail || src.email || "").toLowerCase().trim();
  var ov = document.createElement("div");
  ov.id = "kc-adm-merge-poet-modal";
  ov.className = "modal-overlay open";
  ov.style.zIndex = "999996";
  ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
  ov.innerHTML =
    "<div class=\"modal-sheet\" style=\"max-width:560px;\">" +
      "<div class=\"modal-head\">" +
        "<h3 class=\"modal-title\">🔗 डुप्लिकेट प्रोफ़ाइल को मुख्य प्रोफ़ाइल में मर्ज करें</h3>" +
        "<button type=\"button\" class=\"close-btn\" onclick=\"document.getElementById('kc-adm-merge-poet-modal').remove()\">✕</button>" +
      "</div>" +
      "<div class=\"modal-body\" style=\"text-align:left;\">" +
        "<div style=\"padding:9px 11px; border-radius:12px; background:rgba(185,28,28,0.09); border:1px solid #FCA5A5; font-size:12.5px; margin-bottom:10px;\">" +
          "<strong>मर्ज होने वाली (डुप्लिकेट) प्रोफ़ाइल:</strong> " + esc(src.name) +
          (srcEm ? ("<br/><strong>लॉगिन ईमेल:</strong> " + esc(srcEm)) : "") +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-top:4px;\">नीचे वह <strong>मुख्य पुरानी प्रोफ़ाइल</strong> चुनें जिसमें इसका ईमेल और सारी रचनाएँ जोड़कर इसे मिलाना है:</div>" +
        "</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input id=\"kc-adm-merge-search\" type=\"search\" placeholder=\"मुख्य कवि का नाम या शहर खोजें (हिंदी या English)…\" autocomplete=\"off\" /></div>" +
        "<div id=\"kc-adm-merge-list\" style=\"max-height:50vh; overflow-y:auto;\"></div>" +
      "</div>" +
    "</div>";
  document.body.appendChild(ov);

  var inp = document.getElementById("kc-adm-merge-search");
  var listBox = document.getElementById("kc-adm-merge-list");
  var renderMatches = function() {
    var q = String((inp && inp.value) || "").trim();
    var pts = (state.poets || []).filter(function(pt) {
      if (!pt || !pt.id || pt.id === src.id) return false;
      if (!q) return true;
      var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.ownerEmail || "") + " " + (pt.email || "");
      return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
    }).slice(0, 60);
    if (!pts.length) { listBox.innerHTML = "<div class=\"empty-box\">कोई अन्य कवि प्रोफ़ाइल नहीं मिली।</div>"; return; }
    listBox.innerHTML = pts.map(function(pt) {
      var curEm = pt.ownerEmail || pt.email || "";
      return "<div class=\"admin-list-item\" style=\"margin-bottom:7px;\">" +
        "<div class=\"admin-item-info\">" +
          "<div class=\"admin-item-title\">✒️ " + esc(pt.name) + "</div>" +
          "<div class=\"admin-item-sub\">" + (pt.city ? ("📍 " + esc(pt.city) + " • ") : "") + (curEm ? ("📧 " + esc(curEm)) : "🔓 बिना ईमेल वाली पुरानी प्रोफ़ाइल") + "</div>" +
        "</div>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#7B1620,#B45309); color:#FFF9EC; border-color:var(--gold); font-weight:800;\" onclick=\"kcAdminExecuteMergePoet(dec('" + arg(src.id) + "'), dec('" + arg(pt.id) + "'))\">🔗 इसमें मर्ज करें</button>" +
      "</div>";
    }).join("");
  };
  if (inp) { inp.addEventListener("input", renderMatches); renderMatches(); setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60); }
};

window.kcAdminExecuteMergePoet = function(sourcePoetId, targetPoetId) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) return;
  if (!sourcePoetId || !targetPoetId || sourcePoetId === targetPoetId) return;
  var src = (state.poets || []).find(function(x) { return x && x.id === sourcePoetId; });
  var tgt = (state.poets || []).find(function(x) { return x && x.id === targetPoetId; });
  if (!src || !tgt) { showToast("प्रोफ़ाइल नहीं मिली"); return; }

  window.kcConfirmAction(
    "🔗 प्रोफ़ाइल मर्ज की अंतिम पुष्टि",
    "क्या आप “" + src.name + "” का ईमेल, डेटा और सारी रचनाएँ मुख्य प्रोफ़ाइल “" + tgt.name + "” में जोड़कर डुप्लिकेट प्रोफ़ाइल “" + src.name + "” को हटाना चाहते हैं?",
    "🔗 हाँ, मर्ज करें",
    function() {
      var allEmails = [];
      var pushEm = function(e) { var c = String(e || "").toLowerCase().trim(); if (c && allEmails.indexOf(c) === -1) allEmails.push(c); };
      pushEm(tgt.ownerEmail); pushEm(tgt.email);
      if (Array.isArray(tgt.linkedEmails)) tgt.linkedEmails.forEach(pushEm);
      pushEm(src.ownerEmail); pushEm(src.email);
      if (Array.isArray(src.linkedEmails)) src.linkedEmails.forEach(pushEm);

      if (allEmails.length) {
        tgt.ownerEmail = tgt.ownerEmail ? String(tgt.ownerEmail).toLowerCase().trim() : allEmails[0];
        tgt.linkedEmails = allEmails.filter(function(x) { return x !== tgt.ownerEmail; });
      }
      // Preserve main profile fields; fill only missing ones from duplicate
      if (!tgt.mobile && src.mobile) tgt.mobile = src.mobile;
      if (!tgt.photo && src.photo) tgt.photo = src.photo;
      if (!tgt.city && src.city) tgt.city = src.city;
      if (!tgt.birth && src.birth) tgt.birth = src.birth;
      if (!tgt.education && src.education) tgt.education = src.education;
      if (!tgt.occupation && src.occupation) tgt.occupation = src.occupation;
      if (!tgt.special && src.special) tgt.special = src.special;
      tgt.views = Number(tgt.views || 0) + Number(src.views || 0);
      tgt.updatedAt = Date.now();

      var jobs = [cloudSaveDoc("poets", tgt.id, tgt)];
      var srcNmLow = String(src.name || "").trim().toLowerCase();
      var srcEmLow = String(src.ownerEmail || src.email || "").toLowerCase().trim();

      // Re-assign all poems under duplicate name/email to target main profile!
      (state.poems || []).forEach(function(pm) {
        if (!pm || !pm.id) return;
        var pmPoetLow = String(pm.poet || "").trim().toLowerCase();
        var pmEmLow = String(pm.ownerEmail || pm.email || "").toLowerCase().trim();
        if ((srcNmLow && pmPoetLow === srcNmLow) || (srcEmLow && pmEmLow === srcEmLow)) {
          pm.poet = tgt.name;
          if (tgt.ownerEmail) pm.ownerEmail = tgt.ownerEmail;
          pm.updatedAt = Date.now();
          jobs.push(cloudSaveDoc("poems", pm.id, pm));
        }
      });

      // Also re-assign any pending poems under duplicate name/email to target main profile!
      (state.pendingPoems || []).forEach(function(ppm) {
        if (!ppm || !ppm.id) return;
        var ppmPoetLow = String(ppm.poet || "").trim().toLowerCase();
        var ppmEmLow = String(ppm.ownerEmail || ppm.email || "").toLowerCase().trim();
        if ((srcNmLow && ppmPoetLow === srcNmLow) || (srcEmLow && ppmEmLow === srcEmLow)) {
          ppm.poet = tgt.name;
          if (tgt.ownerEmail) ppm.ownerEmail = tgt.ownerEmail;
          ppm.updatedAt = Date.now();
          jobs.push(cloudSaveDoc("pending_poems", ppm.id, ppm));
        }
      });

      // Sync social_users for every linked email to show main profile name & photo
      allEmails.forEach(function(emItem) {
        var su = (state.socialUsers || []).find(function(u) { return u && String(u.email || "").toLowerCase().trim() === emItem; });
        if (su && su.id) {
          su.name = tgt.name || su.name;
          if (tgt.photo) su.photo = tgt.photo;
          if (tgt.city) su.city = tgt.city;
          su.linkedPoetId = tgt.id;
          su.updatedAt = Date.now();
          jobs.push(cloudSaveDoc("social_users", su.id, su));
        }
      });

      // Migrate any followers of the duplicate poet onto the main target poet using REAL follows schema!
      var tgtTKey = (tgt.ownerEmail && String(tgt.ownerEmail).trim())
        ? ("em:" + String(tgt.ownerEmail).toLowerCase().trim())
        : ("id:" + tgt.id);
      (state.follows || []).forEach(function(fl) {
        if (!fl || !fl.id) return;
        var flTid = String(fl.targetPoetId || "").trim();
        var flTnm = String(fl.targetPoetName || fl.poetName || "").trim().toLowerCase();
        var flTem = String(fl.targetEmail || "").trim().toLowerCase();
        if ((flTid && flTid === src.id) || (srcNmLow && flTnm === srcNmLow) || (srcEmLow && flTem === srcEmLow)) {
          fl.targetPoetId = tgt.id;
          fl.targetPoetName = tgt.name;
          if (tgt.ownerEmail) fl.targetEmail = String(tgt.ownerEmail).toLowerCase().trim();
          fl.targetKey = tgtTKey;
          jobs.push(cloudSaveDoc("follows", fl.id, fl));
        }
      });

      // Preserve Chaupal Sahitya featured badge if duplicate poet was featured
      if (Array.isArray(state.chaupalSahityaPoets)) {
        var normCS = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
        var srcWasCS = state.chaupalSahityaPoets.some(function(x) { return normCS(x) === normCS(src.name); });
        if (srcWasCS) {
          state.chaupalSahityaPoets = state.chaupalSahityaPoets.filter(function(x) { return normCS(x) !== normCS(src.name); });
          if (!state.chaupalSahityaPoets.some(function(x) { return normCS(x) === normCS(tgt.name); })) state.chaupalSahityaPoets.push(tgt.name);
          if (state.settings) { state.settings.chaupalSahityaPoets = state.chaupalSahityaPoets.slice(); jobs.push(cloudSaveDoc("settings", "settings", state.settings)); }
        }
      }
      if (typeof syncPoetToLinkedAdmin === "function") syncPoetToLinkedAdmin(tgt);
      state.poets = (state.poets || []).filter(function(x) { return x && x.id !== src.id; });
      if (state.editingPoetId === src.id) state.editingPoetId = null;
      jobs.push(cloudDeleteDoc("poets", src.id));

      Promise.all(jobs).then(function() {
        var m = document.getElementById("kc-adm-merge-poet-modal");
        if (m) m.remove();
        renderAll();
        renderAdminStudio();
        showToast("✅ “" + src.name + "” को मुख्य प्रोफ़ाइल “" + tgt.name + "” में सफलतापूर्वक मर्ज कर दिया गया ✨");
      });
    }
  );
};

function deletePoet(id) {
  window.kcConfirmAction("🗑️ कवि प्रोफ़ाइल हटाएँ", "क्या आप इस कवि प्रोफ़ाइल को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    state.poets = (state.poets || []).filter(function(x) { return x && x.id !== id; });
    cloudDeleteDoc("poets", id).then(function() { renderAll(); renderAdminStudio(); if (typeof showToast === "function") showToast("🗑️ कवि प्रोफ़ाइल हटाई गई ✓"); });
  });
}

function saveAdminMemberForm() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var nEl = document.getElementById("f-adm-name"); var dEl = document.getElementById("f-adm-desig");
  var name = nEl ? nEl.value.trim() : ""; var designation = dEl ? dEl.value.trim() : "";
  if (!name || !designation) { showToast("नाम और पद लिखें"); return; }
  var id = state.editingAdminId || ("admin_" + Date.now());
  var ex = state.admins.find(function(x) { return x.id === id; }) || {};
  var linkedPt = getLinkedPoetForAdmin(Object.assign({}, ex, { name: name }));
  var emailVal = ((document.getElementById("f-adm-email") || { value: "" }).value || ex.ownerEmail || (linkedPt && linkedPt.ownerEmail) || "").trim().toLowerCase();
  var item = Object.assign({}, ex, {
    id: id,
    name: name,
    designation: designation,
    ownerEmail: emailVal,
    linkedPoetId: (linkedPt && linkedPt.id) || ex.linkedPoetId || "",
    city: (document.getElementById("f-adm-city") || { value: "" }).value.trim() || (linkedPt && linkedPt.city) || "",
    role: (document.getElementById("f-adm-role") || { value: "" }).value.trim(),
    photo: state.tempAdminPhotoCleared ? "" : (state.tempAdminPhoto || ex.photo || (linkedPt && linkedPt.photo) || ""),
    bio: ex.bio || (linkedPt && (linkedPt.special || linkedPt.bio)) || "",
    order: ex.order || (state.admins.length + 1),
    updatedAt: Date.now()
  });
  syncAdminToLinkedPoet(item);
  var existed = state.admins.some(function(x) { return x.id === id; });
  if (existed) state.admins = state.admins.map(function(x) { return x.id === id ? item : x; }); else state.admins.push(item);
  cloudSaveDoc("admins", id, item).then(function() { state.editingAdminId = null; state.tempAdminPhoto = ""; state.tempAdminPhotoCleared = false; renderAll(); renderAdminStudio(); showToast("एडमिन व कवि प्रोफ़ाइल दोनों सिंक होकर सहेजी गईं 👑"); });
}
function editAdminMember(id) {
  state.adminTab = "admins";
  state.editingAdminId = id;
  state.tempAdminPhoto = "";
  state.tempAdminPhotoCleared = false;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deleteAdminMember(id) {
  window.kcConfirmAction("🗑️ एडमिन सदस्य हटाएँ", "क्या आप इस सदस्य को एडमिन मण्डल से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    state.admins = (state.admins || []).filter(function(x) { return x && x.id !== id; });
    cloudDeleteDoc("admins", id).then(function() { renderAll(); renderAdminStudio(); if (typeof showToast === "function") showToast("🗑️ एडमिन सदस्य हटाया गया ✓"); });
  });
}

function saveEventForm() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var title = (document.getElementById("f-evt-title") || { value: "" }).value.trim(); if (!title) { showToast("कार्यक्रम का नाम लिखें"); return; }
  var id = state.editingEventId || ("evt_" + Date.now());
  var ex = state.events.find(function(x) { return x.id === id; });
  var item = Object.assign({}, ex || {}, {
    id: id,
    title: title,
    date: (document.getElementById("f-evt-date") || { value: "" }).value.trim(),
    time: (document.getElementById("f-evt-time") || { value: "" }).value.trim(),
    status: (ex && ex.status) || "आगामी",
    description: (document.getElementById("f-evt-desc") || { value: "" }).value.trim(),
    createdAt: ex ? ex.createdAt : Date.now(),
    updatedAt: Date.now()
  });
  if (ex) state.events = state.events.map(function(x) { return x.id === id ? item : x; }); else state.events.unshift(item);
  state.editingEventId = null;
  cloudSaveDoc("events", id, item).then(function() { renderAll(); renderAdminStudio(); showToast(ex ? "कार्यक्रम अपडेट हो गया 📅" : "कार्यक्रम सहेजा गया 📅"); });
}
function editEvent(id) {
  state.adminTab = "events";
  state.editingEventId = id;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deleteEvent(id) {
  window.kcConfirmAction("🗑️ कार्यक्रम हटाएँ", "क्या आप इस कार्यक्रम को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
  state.events = state.events.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("events", id).then(function() { renderAll(); renderAdminStudio(); showToast("कार्यक्रम हटाया गया"); });
  });
}

function kcCaptureThumbFromVideoFile(fileBlob) {
  return new Promise(function(resolve) {
    try {
      var u = URL.createObjectURL(fileBlob);
      var v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.preload = "metadata"; v.src = u;
      var done = false;
      var finish = function(out) {
        if (done) return; done = true;
        try { URL.revokeObjectURL(u); } catch (e) {}
        resolve(out);
      };
      setTimeout(function() { finish({ thumb: "", orientation: "horizontal", duration: "" }); }, 4500);
      v.onloadeddata = function() {
        try { v.currentTime = Math.min(1.0, (v.duration && isFinite(v.duration)) ? v.duration * 0.15 : 0); } catch (e) {}
      };
      v.onseeked = function() {
        try {
          var vw = v.videoWidth || 640, vh = v.videoHeight || 360;
          var c = document.createElement("canvas");
          var scale = Math.min(1, 480 / Math.max(vw, vh));
          c.width = Math.max(160, Math.round(vw * scale));
          c.height = Math.max(160, Math.round(vh * scale));
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          var dur = (v.duration && isFinite(v.duration)) ? (Math.floor(v.duration / 60) + ":" + String(Math.floor(v.duration % 60)).padStart(2, "0")) : "";
          finish({ thumb: c.toDataURL("image/jpeg", 0.78), orientation: vh > vw ? "vertical" : "horizontal", duration: dur });
        } catch (e) { finish({ thumb: "", orientation: "horizontal", duration: "" }); }
      };
      v.onerror = function() { finish({ thumb: "", orientation: "horizontal", duration: "" }); };
    } catch (e) { resolve({ thumb: "", orientation: "horizontal", duration: "" }); }
  });
}

function kcHandleAdminVideoFilePick(inp) {
  var f = inp && inp.files && inp.files[0];
  state.tempAdminVideoFile = f || null;
  var stEl = document.getElementById("f-vid-file-status");
  if (stEl) stEl.textContent = f ? ("✅ फ़ाइल चयनित: " + f.name + " (" + (f.size / 1048576).toFixed(1) + " MB)") : "";
}

function saveVideoForm() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var title = (document.getElementById("f-vid-title") || { value: "" }).value.trim();
  var url = (document.getElementById("f-vid-url") || { value: "" }).value.trim();
  var desc = (document.getElementById("f-vid-desc") || { value: "" }).value.trim();
  var poet = (document.getElementById("f-vid-poet") || { value: "" }).value.trim();
  var cat = ((document.getElementById("f-vid-cat") || { value: "वीडियो" }).value || "वीडियो").trim();
  var isLive = !!((document.getElementById("f-vid-islive") || { checked: false }).checked);
  var pickedFile = state.tempAdminVideoFile || null;
  var id = state.editingVideoId || ("vid_" + Date.now());
  var ex = state.videos.find(function(x) { return x.id === id; });

  if (!title) { showToast("कृपया वीडियो का शीर्षक लिखें"); return; }
  if (!url && !pickedFile && !(ex && (ex.hasLocalBlob || ex.cloudMode === "firestore_chunks" || ex.cloudMode === "storage"))) {
    showToast("कृपया YouTube / Facebook लिंक भरें या फ़ोन से वीडियो फ़ाइल चुनें");
    return;
  }

  var finalizeSave = function(extraMeta) {
    var me = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
    var isFb = window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(url);
    var ytId = (typeof extractYouTubeId === "function") ? extractYouTubeId(url) : "";
    var autoCat = cat;
    if (!ex && cat === "वीडियो") {
      if (isFb) autoCat = "📘 फेसबुक वीडियो";
      else if (ytId) autoCat = "📺 यूट्यूब वीडियो";
      else if (pickedFile) autoCat = "🎬 अपलोडेड वीडियो";
    }
    var item = Object.assign({}, ex || {}, {
      id: id,
      title: title,
      url: url || (ex && ex.url) || "",
      desc: desc,
      description: desc,
      lowerThirdPoet: poet || (ex && ex.lowerThirdPoet) || "",
      category: autoCat,
      isLive: isLive,
      date: (ex && ex.date) || new Date().toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" }),
      ownerEmail: (ex && ex.ownerEmail) || me,
      views: Number((ex && ex.views) || 0),
      likes: Number((ex && ex.likes) || 0),
      createdAt: ex ? ex.createdAt : Date.now(),
      updatedAt: Date.now()
    }, extraMeta || {});
    if (ytId && !item.thumb) item.thumb = "https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg";

    if (ex) state.videos = state.videos.map(function(x) { return x.id === id ? item : x; });
    else state.videos.unshift(item);

    state.editingVideoId = null;
    state.tempAdminVideoFile = null;
    try { renderAll(); } catch (eRv) {}
    try { if (typeof renderVideosPane === "function") renderVideosPane(); } catch (eVp) {}
    try { renderAdminStudio(); } catch (eRa) {}
    showToast(ex ? "⏳ वीडियो अपडेट हो रहा है…" : "⏳ वीडियो जोड़ा जा रहा है…");
    cloudSaveDoc("videos", id, item).then(function(okV) {
      try { renderAll(); } catch (eRv2) {}
      try { if (typeof renderVideosPane === "function") renderVideosPane(); } catch (eVp2) {}
      showToast(okV ? (ex ? "✅ वीडियो क्लाउड पर अपडेट हो गया ✨" : "✅ वीडियो प्रकाशित हो गया 🎬") : "💾 वीडियो सहेजा गया — क्लाउड सिंक कतार में ✓");
    });

    if (pickedFile && typeof window.saveVideoBlobToDB === "function") {
      window.saveVideoBlobToDB(id, pickedFile).then(function() {
        if (typeof window.uploadVideoToCloudMultiLayer === "function") {
          showToast("☁️ वीडियो क्लाउड पर अपलोड हो रहा है…");
          return window.uploadVideoToCloudMultiLayer(id, pickedFile).then(function(res) {
            if (res && res.mode === "storage" && res.url) {
              item.url = res.url; item.cloudMode = "storage";
            } else if (res && (res.mode === "firestore_chunks" || res.mode === "chunks")) {
              item.cloudMode = "firestore_chunks"; item.chunkCount = res.totalChunks || res.chunkCount || 0;
            }
            cloudSaveDoc("videos", id, item);
            if (typeof renderVideosPane === "function") renderVideosPane();
            showToast("☁️ वीडियो क्लाउड सिंक पूर्ण — अब हर फ़ोन पर चलेगा ✨");
          });
        }
      });
    }
  };

  if (pickedFile) {
    showToast("⏳ वीडियो तैयार हो रहा है…");
    kcCaptureThumbFromVideoFile(pickedFile).then(function(meta) {
      finalizeSave({
        thumb: (meta && meta.thumb) || (ex && ex.thumb) || "",
        orientation: (meta && meta.orientation) || "horizontal",
        duration: (meta && meta.duration) || "",
        hasLocalBlob: true,
        cloudMode: "syncing",
        mimeType: pickedFile.type || "video/mp4"
      });
    });
  } else if (window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(url)) {
    showToast("📘 Facebook वीडियो लिंक जाँचा जा रहा है…");
    window.kcResolveFacebookMetaViaWorker(url).then(function(fbMeta) {
      var extra = { orientation: window.kcIsFacebookReelUrl(url) ? "vertical" : "horizontal" };
      if (fbMeta && fbMeta.ok) {
        if (fbMeta.resolvedUrl) extra.fbResolvedUrl = fbMeta.resolvedUrl;
        if (fbMeta.thumb && !(ex && ex.thumb)) extra.thumb = fbMeta.thumb;
        if (fbMeta.isReel) extra.orientation = "vertical";
      }
      finalizeSave(extra);
    });
  } else {
    finalizeSave(null);
  }
}

function editVideo(id) {
  state.adminTab = "videos";
  state.editingVideoId = id;
  state.tempAdminVideoFile = null;
  var am = document.getElementById("admin-modal");
  if (am && !am.classList.contains("open")) {
    state.adminUnlocked = true;
    am.classList.add("open");
  }
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}

function deleteVideo(id) {
  var _v = (state.videos || []).find(function(x) { return x && x.id === id; });
  var _vt = _v && _v.title ? ("“" + _v.title + "”") : "इस वीडियो";
  window.kcConfirmAction("🗑️ वीडियो हटाएँ", "क्या आप " + _vt + " को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
  state.videos = state.videos.filter(function(x) { return x.id !== id; });
  if (typeof window.deleteVideoBlobFromDB === "function") { try { window.deleteVideoBlobFromDB(id); } catch (e) {} }
  if (window.db && typeof ROOT_COL !== "undefined") {
    try {
      db.collection(ROOT_COL).doc("video_chunks").collection(id).get().then(function(snap) {
        if (snap && !snap.empty) snap.forEach(function(d) { d.ref.delete().catch(function() {}); });
      }).catch(function() {});
    } catch (e) {}
  }
  cloudDeleteDoc("videos", id).then(function() {
    renderAll();
    if (typeof renderVideosPane === "function") renderVideosPane();
    if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
    var am = document.getElementById("admin-modal");
    if (am && am.classList.contains("open")) renderAdminStudio();
    showToast("🗑️ वीडियो हटाया गया");
  });
  });
}

function saveCompetitionForm() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  state.competition = Object.assign({}, state.competition, {
    title: (document.getElementById("f-cmp-title") || { value: state.competition.title }).value.trim() || state.competition.title,
    prize1: (document.getElementById("f-cmp-p1") || { value: "" }).value.trim(),
    prize2: (document.getElementById("f-cmp-p2") || { value: "" }).value.trim(),
    prize3: (document.getElementById("f-cmp-p3") || { value: "" }).value.trim()
  });
  cloudSaveDoc("competition", "competition", state.competition).then(function() { renderAll(); showToast("प्रतियोगिता अपडेट हुई 🏆"); });
}

function dataUrlToBlob(dataUrl) {
  try {
    var sD = String(dataUrl || "");
    var bPos = sD.indexOf(";base64,");
    var hdr = bPos !== -1 ? sD.slice(0, bPos + 7) : sD.split(",")[0];
    var payloadB64 = bPos !== -1 ? sD.slice(bPos + 8) : (sD.indexOf(",") !== -1 ? sD.slice(sD.lastIndexOf(",") + 1) : "");
    var mimeMatch = (hdr || "").match(/:(.*?);/);
    var mime = (mimeMatch && mimeMatch[1]) || "application/pdf";
    var raw = atob(payloadB64);
    var arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return new Blob([arr], { type: mime });
  } catch (e) {
    return null;
  }
}

function uploadPdfToCloudStorage(id, pdfPayload, fileName) {
  if (!storage || !pdfPayload) return Promise.resolve("");
  var blobToUpload = null;
  if (pdfPayload instanceof Blob) {
    blobToUpload = pdfPayload;
  } else if (typeof pdfPayload === "string" && pdfPayload.indexOf("data:") === 0) {
    blobToUpload = dataUrlToBlob(pdfPayload);
  }
  if (!blobToUpload) return Promise.resolve("");
  try {
    var safeName = (fileName || (id + ".pdf")).replace(/[^a-zA-Z0-9_.-]/g, "_");
    if (!storage && typeof window.kcEnsureFirebaseStorage === "function") storage = window.kcEnsureFirebaseStorage(); var ref = storage.ref().child("kavya_chaupal_pdfs/" + id + "_" + safeName);
    return ref.put(blobToUpload, { contentType: "application/pdf" }).then(function(snap) {
      return snap.ref.getDownloadURL();
    }).catch(function(err) {
      console.warn("PDF Storage upload fallback:", err);
      return "";
    });
  } catch (e) {
    return Promise.resolve("");
  }
}

function saveEbookForm() {
  var title = (document.getElementById("f-eb-title") || { value: "" }).value.trim();
  var author = (document.getElementById("f-eb-author") || { value: "" }).value.trim();
  var category = (document.getElementById("f-eb-cat") || { value: "साझा काव्य संकलन" }).value;
  var description = (document.getElementById("f-eb-desc") || { value: "" }).value.trim();
  var link = (document.getElementById("f-eb-link") || { value: "" }).value.trim();
  var pdfSource = state.tempEbookPdfBlob || state.tempEbookPdfData || null;
  var pdfFileName = state.tempEbookPdfName || "";
  var hasLocalPdf = !!pdfSource;
  if (!title || !author) { showToast("पुस्तक का नाम और लेखक भरें"); return; }
  if (!hasLocalPdf && !link) { showToast("कृपया PDF फ़ाइल चुनें या PDF लिंक दें"); return; }
  var id = "eb_" + Date.now();
  var sizeKb = state.tempEbookPdfSizeKb || 0;
  var item = {
    id: id,
    title: title,
    author: author,
    category: category,
    description: description,
    link: link,
    pdfUrl: "",
    hasLocalPdf: hasLocalPdf,
    pdfSizeKb: sizeKb,
    pdfData: state.tempEbookPdfData || "",
    createdAt: Date.now()
  };

  if (hasLocalPdf) {
    showToast("PDF क्लाउड पर अपलोड हो रही है, कृपया प्रतीक्षा करें... ⏳");
  }

  var proceedAfterLocalAndCloud = function(uploadedUrl) {
    if (uploadedUrl) {
      item.pdfUrl = uploadedUrl;
    }
    state.ebooks.unshift(item);
    var cloudItem = Object.assign({}, item);
    if (!cloudItem.pdfData || cloudItem.pdfData.length > 750000) {
      cloudItem.pdfData = "";
    }
    cloudSaveDoc("ebooks", id, cloudItem).then(function() {
      state.tempEbookPdfData = "";
      state.tempEbookPdfBlob = null;
      state.tempEbookPdfName = "";
      state.tempEbookPdfSizeKb = 0;
      pushNotification("पुस्तक लाइब्रेरी में नई पुस्तक जुड़ी 📚", "“" + title + "” — " + author, "info", id, "");
      renderAll();
      renderAdminStudio();
      if (hasLocalPdf && !uploadedUrl) {
        showToast("PDF लोकल में जुड़ी; यदि अन्य डिवाइस पर खोलनी हो तो वेब/ड्राइव लिंक या Storage नियम जाँचें ⚠️");
      } else {
        showToast("PDF पुस्तक लाइब्रेरी में जुड़ गई 📚✓");
      }
    });
  };

  var localPromise = hasLocalPdf
    ? savePdfToIndexedDb(id, pdfSource, pdfFileName)
    : Promise.resolve(false);

  var uploadPromise = hasLocalPdf
    ? uploadPdfToCloudStorage(id, pdfSource, pdfFileName)
    : Promise.resolve("");

  Promise.all([localPromise, uploadPromise]).then(function(resPair) {
    proceedAfterLocalAndCloud(resPair[1] || "");
  });
}
function editEbook(id) {
  state.adminTab = "ebooks";
  state.editingEbookId = id;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deleteEbook(id) {
  window.kcConfirmAction("🗑️ ई-पुस्तक हटाएँ", "क्या आप इस पुस्तक को लाइब्रेरी से स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
  state.ebooks = state.ebooks.filter(function(x) { return x.id !== id; });
  if (window.db && typeof ROOT_COL !== "undefined") {
    try {
      db.collection(ROOT_COL).doc("pdf_chunks").collection(id).get().then(function(snap) {
        if (snap && !snap.empty) snap.forEach(function(d) { d.ref.delete().catch(function() {}); });
      }).catch(function() {});
    } catch (e) {}
  }
  cloudDeleteDoc("ebooks", id).then(function() { renderAll(); renderAdminStudio(); showToast("🗑️ पुस्तक हटाई गई"); });
  });
}

function syncConferenceConfigFromSettings() {
  try {
    if (window.chaupalSocialState && state && state.settings) {
      chaupalSocialState.forceTurnRelay = !!state.settings.forceTurnRelay;
    }
  } catch (e) {}
}

function saveSettingsForm() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  try {
    if (!state.settings || typeof state.settings !== "object") {
      state.settings = Object.assign({}, typeof DEFAULT_SETTINGS !== "undefined" ? DEFAULT_SETTINGS : {});
    }
    var readVal = function(id, fallback) {
      var el = document.getElementById(id);
      return el ? String(el.value || "").trim() : fallback;
    };
    var readChk = function(id, fallback) {
      var el = document.getElementById(id);
      return el ? Boolean(el.checked) : Boolean(fallback);
    };

    state.settings.appName = readVal("f-set-name", state.settings.appName || "काव्य चौपाल") || "काव्य चौपाल";
    state.settings.appShareUrl = readVal("f-set-app-url", state.settings.appShareUrl || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open") || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
    state.settings.adminEmail = readVal("f-set-adm-email", state.settings.adminEmail || "").toLowerCase();
    state.settings.adminPin = readVal("f-set-pin", state.settings.adminPin || "1234") || "1234";
    state.settings.geminiApiKey = readVal("f-set-gemini-key", state.settings.geminiApiKey || "");
    state.settings.hfApiTokens = readVal("f-set-hf-tokens", state.settings.hfApiTokens || "");
    state.settings.groqApiKey = readVal("f-set-groq-key", state.settings.groqApiKey || "");
    state.settings.hordeApiKey = readVal("f-set-horde-key", state.settings.hordeApiKey || "");
    state.settings.fcmVapidKey = readVal("f-set-fcm-vapid", state.settings.fcmVapidKey || "");
    state.settings.pushWebhookUrl = readVal("f-set-push-webhook", state.settings.pushWebhookUrl || "");
    state.settings.cloudinaryCloudName = readVal("f-set-cld-name", state.settings.cloudinaryCloudName || "");
    state.settings.cloudinaryUploadPreset = readVal("f-set-cld-preset", state.settings.cloudinaryUploadPreset || "");
    state.settings.cloudinaryBackupName = readVal("f-set-cld-name2", state.settings.cloudinaryBackupName || "");
    state.settings.cloudinaryBackupPreset = readVal("f-set-cld-preset2", state.settings.cloudinaryBackupPreset || "");
    state.settings.r2MediaEnabled = readChk("f-set-r2-enabled", state.settings.r2MediaEnabled);
    state.settings.sfuEnabled = readChk("f-set-sfu-enabled", state.settings.sfuEnabled);
    state.settings.sfuProvider = readVal("f-set-sfu-provider", state.settings.sfuProvider || "auto-sfu-mesh") || "auto-sfu-mesh";
    state.settings.sfuEndpoint = readVal("f-set-sfu-url", state.settings.sfuEndpoint || "");
    state.settings.sfuTokenEndpoint = readVal("f-set-sfu-token-url", state.settings.sfuTokenEndpoint || "");
    state.settings.sfuApiKey = readVal("f-set-sfu-key", state.settings.sfuApiKey || "");
    state.settings.customTurnUrl = readVal("f-set-turn-url", state.settings.customTurnUrl || "");
    state.settings.customTurnUsername = readVal("f-set-turn-user", state.settings.customTurnUsername || "");
    state.settings.customTurnCredential = readVal("f-set-turn-pass", state.settings.customTurnCredential || "");
    state.settings.forceTurnRelay = readChk("f-set-force-relay", state.settings.forceTurnRelay);
    if (state.tempLogoData) {
      state.settings.logo = state.tempLogoData;
      state.tempLogoData = "";
    }
    state.settings.updatedAt = Date.now();

    syncConferenceConfigFromSettings();

    // Strip any undefined values so Firestore .set() never rejects the document
    var cleanSettings = state.settings; try { cleanSettings = JSON.parse(JSON.stringify(state.settings)); } catch (e) {}
    if (typeof saveLocalCache === "function") saveLocalCache();

    cloudSaveDoc("settings", "settings", cleanSettings).then(function(ok) {
      if (typeof renderAll === "function") renderAll();
      if (typeof renderAdminStudio === "function") renderAdminStudio();
      if (ok) {
        showToast("✅ मंच सेटिंग्स सफलतापूर्वक सहेजी गईं ✨");
      } else {
        showToast("⚠️ सेटिंग्स फ़ोन में सहेजी गईं, पर क्लाउड सिंक विफल रहा — इंटरनेट जाँचें");
      }
    }).catch(function() {
      showToast("⚠️ सेटिंग्स सहेजने में त्रुटि आई — कृपया पुनः प्रयास करें");
    });
  } catch (err) {
    showToast("⚠️ सेटिंग्स सहेजते समय त्रुटि: " + ((err && err.message) || "अज्ञात"));
  }
}

function openSubmitModal(tab) {
  if (!document.getElementById("submit-modal").classList.contains("open")) pushAppView("submit");
  state.submitTab = tab || "poem";
  state.submitSuccessMsg = "";
  state.tempPublicPoetPhoto = "";
  state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;
  document.getElementById("submit-modal").classList.add("open");
  if (state.currentUser && state.currentUser.email && !getPoetByEmail(state.currentUser.email)) {
    kcFetchOwnPendingProfileFromCloud(state.currentUser.email);
  }
  renderSubmitModal();
}
function setSubmitTab(tab) { state.submitTab = tab; renderSubmitModal(); }
function setAuthMode(mode) { state.authMode = mode; renderSubmitModal(); }
function isMobileOrWebView() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ""); }

function formatAuthErrorHi(err) {
  var code = (err && err.code) || "";
  if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
    return "ईमेल या पासवर्ड ग़लत है। ‘पासवर्ड दिखाएँ’ पर टिक करके जाँचें या ‘फॉरगेट पासवर्ड’ का उपयोग करें।";
  }
  if (code === "auth/user-not-found") {
    return "इस ईमेल से कोई खाता नहीं मिला। नया खाता बनाने के लिए ‘नया खाता बनाएँ’ टैब चुनें।";
  }
  if (code === "auth/invalid-email") {
    return "कृपया सही ईमेल पता लिखें।";
  }
  if (code === "auth/email-already-in-use") {
    return "यह ईमेल पहले से पंजीकृत है। कृपया ‘लॉगिन करें’ टैब से प्रवेश करें।";
  }
  if (code === "auth/weak-password") {
    return "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।";
  }
  if (code === "auth/too-many-requests") {
    return "बहुत अधिक प्रयास किए गए हैं। कृपया कुछ देर बाद प्रयास करें या पासवर्ड रीसेट करें।";
  }
  if (code === "auth/network-request-failed") {
    return "इंटरनेट कनेक्शन में समस्या है। नेटवर्क जाँचकर पुनः प्रयास करें।";
  }
  if (code === "auth/unauthorized-domain") {
    return "यह डोमेन Firebase Authorized Domains में जुड़ा नहीं है (Firebase Console -> Auth -> Settings में डोमेन जोड़ें)।";
  }
  if (code === "auth/operation-not-allowed") {
    return "Firebase Console में यह लॉगिन माध्यम (Google / Email) सक्षम नहीं है।";
  }
  if (code === "auth/popup-closed-by-user") {
    return "Google लॉगिन विंडो बीच में बंद कर दी गई।";
  }
  return (err && err.message) ? err.message : "लॉगिन प्रक्रिया पूरी नहीं हो सकी।";
}

function setAuthFeedbackMsg(boxId, msg, isSuccess) {
  var box = document.getElementById(boxId);
  if (!box) return;
  if (!msg) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  box.style.display = "block";
  box.style.background = isSuccess ? "rgba(22, 163, 74, 0.14)" : "rgba(217, 38, 78, 0.12)";
  box.style.borderColor = isSuccess ? "#16A34A" : "rgba(217, 38, 78, 0.45)";
  box.style.color = isSuccess ? "#15803D" : "#B91C1C";
  if (document.documentElement.getAttribute("data-theme") === "night") {
    box.style.color = isSuccess ? "#86EFAC" : "#FCA5A5";
  }
  box.innerHTML = esc(msg);
}

function togglePasswordVisibility(inputId, checkboxEl) {
  var inp = document.getElementById(inputId);
  if (!inp) return;
  inp.type = (checkboxEl && checkboxEl.checked) ? "text" : "password";
}

function sendForgotPasswordReset(emailInputId, feedbackBoxId) {
  if (!auth) {
    var m0 = "Firebase Auth उपलब्ध नहीं है।";
    showToast(m0);
    setAuthFeedbackMsg(feedbackBoxId, m0, false);
    return;
  }
  var email = ((document.getElementById(emailInputId) || { value: "" }).value || "").trim().toLowerCase();
  if (!email) {
    var m1 = "पासवर्ड रीसेट लिंक भेजने के लिए पहले ऊपर अपना ईमेल पता लिखें।";
    showToast(m1);
    setAuthFeedbackMsg(feedbackBoxId, m1, false);
    return;
  }
  setAuthFeedbackMsg(feedbackBoxId, "पासवर्ड रीसेट लिंक भेजा जा रहा है...", true);
  auth.sendPasswordResetEmail(email).then(function() {
    var okMsg = email + " पर पासवर्ड रीसेट लिंक भेज दिया गया है। अपना Inbox व Spam फ़ोल्डर देखें।";
    showToast("रीसेट लिंक भेजा गया ✓");
    setAuthFeedbackMsg(feedbackBoxId, okMsg, true);
  }).catch(function(err) {
    var hiErr = formatAuthErrorHi(err);
    showToast(hiErr);
    setAuthFeedbackMsg(feedbackBoxId, hiErr, false);
  });
}

function signInWithGoogle(context) {
  var fbId = context === "admin" ? "adm-auth-feedback" : "member-auth-feedback";
  var finishSuccess = function(userObj) {
    var em = ((userObj && userObj.email) || "").toLowerCase().trim();
    if (!em) return false;
    if (context === "admin" && state.settings.adminEmail && em !== state.settings.adminEmail.toLowerCase().trim()) {
      var admMismatch = "यह Google खाता (" + em + ") पंजीकृत एडमिन ईमेल से मेल नहीं खाता।";
      showToast(admMismatch);
      setAuthFeedbackMsg(fbId, admMismatch, false);
      return false;
    }
    state.currentUser = {
      uid: (userObj && userObj.uid) || ("g_" + btoa(unescape(encodeURIComponent(em))).replace(/[^a-zA-Z0-9]/g, "").slice(0, 20)),
      email: em,
      displayName: (userObj && userObj.displayName) || em.split("@")[0],
      photoURL: (userObj && userObj.photoURL) || ""
    };
    saveLocalCache();
    syncLinkedProfilesForCurrentUser(state.currentUser);
    if (context === "admin") {
      state.adminUnlocked = true;
      renderAdminStudio();
    }
    setAuthFeedbackMsg(fbId, "", true);
    renderAll();
    showToast("Google लॉगिन सफल ✓");
    return true;
  };

  if (!auth || !window.firebase || !firebase.auth || !firebase.auth.GoogleAuthProvider) {
    var m0 = "Firebase Auth उपलब्ध नहीं है — कृपया ईमेल और पासवर्ड का उपयोग करें।";
    showToast(m0);
    setAuthFeedbackMsg(fbId, m0, false);
    return;
  }

  var provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  showToast("Google लॉगिन खोला जा रहा है...");
  setAuthFeedbackMsg(fbId, "Google खाता चुना जा रहा है, कृपया प्रतीक्षा करें...", true);

  var isInAppBrowser = /FBAN|FBAV|Instagram|Line\/|Twitter|WhatsApp|wv\)/i.test(navigator.userAgent || "");
  if (isInAppBrowser && auth.signInWithRedirect) {
    auth.signInWithRedirect(provider).catch(function(errRed) {
      var msgRed = "इन-ऐप ब्राउज़र में Google लॉगिन के लिए ईमेल/पासवर्ड या बाहरी ब्राउज़र (Chrome) चुनें: " + ((errRed && errRed.message) || "");
      showToast(msgRed.slice(0, 75));
      setAuthFeedbackMsg(fbId, msgRed, false);
    });
    return;
  }

  auth.signInWithPopup(provider).then(function(res) {
    if (res && res.user && res.user.email) {
      finishSuccess(res.user);
    }
  }).catch(function(err) {
    var code = (err && err.code) || "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment" || code === "auth/web-storage-unsupported") {
      if (auth.signInWithRedirect) {
        setAuthFeedbackMsg(fbId, "Google रीडायरेक्ट पेज खोला जा रहा है...", true);
        auth.signInWithRedirect(provider).catch(function(e2) {
          var m2 = "Google रीडायरेक्ट में त्रुटि: " + ((e2 && e2.message) || code);
          showToast(m2.slice(0, 75));
          setAuthFeedbackMsg(fbId, m2, false);
        });
        return;
      }
    }
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      var mCancel = "Google लॉगिन विंडो बंद कर दी गई। पुनः एक क्लिक में प्रयास करें।";
      showToast(mCancel);
      setAuthFeedbackMsg(fbId, mCancel, false);
      return;
    }
    var mErr = "Google लॉगिन त्रुटि: " + ((err && err.message) || code || "अज्ञात त्रुटि");
    showToast(mErr.slice(0, 75));
    setAuthFeedbackMsg(fbId, mErr, false);
  });
}
function submitEmailAuthForm() {
  var fbId = "member-auth-feedback";
  if (!auth) {
    var m0 = "Firebase Auth उपलब्ध नहीं है।";
    showToast(m0);
    setAuthFeedbackMsg(fbId, m0, false);
    return;
  }
  var email = ((document.getElementById("auth-email-in") || { value: "" }).value || "").trim().toLowerCase();
  var pass = ((document.getElementById("auth-pass-in") || { value: "" }).value || "").trim();
  if (!email) {
    var m1 = "कृपया अपना ईमेल पता लिखें।";
    showToast(m1);
    setAuthFeedbackMsg(fbId, m1, false);
    return;
  }
  if (!pass || pass.length < 6) {
    var m2 = "कृपया कम से कम 6 अक्षरों का पासवर्ड लिखें।";
    showToast(m2);
    setAuthFeedbackMsg(fbId, m2, false);
    return;
  }
  setAuthFeedbackMsg(fbId, "सत्यापन किया जा रहा है...", true);
  var p = (state.authMode === "signup") ? auth.createUserWithEmailAndPassword(email, pass) : auth.signInWithEmailAndPassword(email, pass);
  p.then(function() {
    setAuthFeedbackMsg(fbId, "", true);
    showToast("लॉगिन सफल ✓");
  }).catch(function(err) {
    var hiErr = formatAuthErrorHi(err);
    showToast(hiErr);
    setAuthFeedbackMsg(fbId, hiErr, false);
  });
}

function signInAdminEmailPass() {
  var fbId = "adm-auth-feedback";
  if (!auth) {
    var m0 = "Firebase Auth उपलब्ध नहीं है।";
    showToast(m0);
    setAuthFeedbackMsg(fbId, m0, false);
    return;
  }
  var email = ((document.getElementById("adm-login-email") || { value: "" }).value || "").trim().toLowerCase();
  var pass = ((document.getElementById("adm-login-pass") || { value: "" }).value || "").trim();
  if (!email || !pass) {
    var m1 = "कृपया एडमिन ईमेल और पासवर्ड दोनों लिखें।";
    showToast(m1);
    setAuthFeedbackMsg(fbId, m1, false);
    return;
  }
  setAuthFeedbackMsg(fbId, "एडमिन विवरण जाँचा जा रहा है...", true);
  auth.signInWithEmailAndPassword(email, pass).then(function(res) {
    var signedIn = ((res.user && res.user.email) || "").toLowerCase().trim();
    var isAllowedAdm = (typeof window.isVerifiedAdminEmail === "function")
      ? window.isVerifiedAdminEmail(signedIn)
      : (!state.settings.adminEmail || signedIn === state.settings.adminEmail.toLowerCase().trim());
    if (!isAllowedAdm) {
      var m2 = "यह ईमेल (" + signedIn + ") पंजीकृत एडमिन ईमेल नहीं है।";
      showToast(m2);
      setAuthFeedbackMsg(fbId, m2, false);
      return;
    }
    state.adminUnlocked = true;
    setAuthFeedbackMsg(fbId, "", true);
    renderAdminStudio();
    showToast("एडमिन लॉगिन सफल 👑");
  }).catch(function(err) {
    var hiErr = formatAuthErrorHi(err);
    showToast(hiErr);
    setAuthFeedbackMsg(fbId, hiErr, false);
  });
}

function signOutAccount() {
  // [v25.32] Cleanly end any active call, Swar-Sabha room, and private real-time listeners on logout!
  try {
    if (window.chaupalSocialState && chaupalSocialState.activeCallSession && typeof window.stopChaupalCallSession === "function") {
      window.stopChaupalCallSession(false);
    }
    if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
    if (window.incomingCallsUnsub) { try { window.incomingCallsUnsub(); } catch (e) {} window.incomingCallsUnsub = null; }
    if (typeof incomingCallsUnsub !== "undefined" && incomingCallsUnsub) { try { incomingCallsUnsub(); } catch (e) {} incomingCallsUnsub = null; }
    if (window.__KC_SS_ACTIVE_ROOM_ID__) {
      if (typeof window.ssLeaveRoomNowConfirmed === "function") window.ssLeaveRoomNowConfirmed();
      else if (typeof window.ssCloseOrLeave === "function") window.ssCloseOrLeave();
    }
    if (typeof _kcSocialUnsubs !== "undefined" && Array.isArray(_kcSocialUnsubs) && _kcSocialUnsubs.length) {
      _kcSocialUnsubs.forEach(function(fn) { try { if (typeof fn === "function") fn(); } catch (e) {} });
      _kcSocialUnsubs = [];
    }
  } catch (e) {}
  window.__KC_EXPLICIT_LOGOUT__ = true;
  try { localStorage.removeItem("kc_inapp_user_session"); localStorage.removeItem("kc_instant_auth_session_v1"); } catch (e) {}
  try {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication && typeof window.Capacitor.Plugins.FirebaseAuthentication.signOut === "function") {
      window.Capacitor.Plugins.FirebaseAuthentication.signOut().catch(function() {});
    }
  } catch (e) {}
  try {
    var _tkLogout = "";
    if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") {
      _tkLogout = String(window.KCNativeNotify.getFcmToken() || "").trim();
    }
    if (_tkLogout.length > 15 && window.db && typeof ROOT_COL !== "undefined") {
      var _tkDocId = "tk_" + _tkLogout.slice(0, 28).replace(/[^a-zA-Z0-9_-]/g, "");
      db.collection(ROOT_COL).doc("fcm_tokens").collection("items").doc(_tkDocId).set({ email: "", ownerEmail: "", updatedAt: Date.now() }, { merge: true }).catch(function() {});
    }
    if (window.KCNativeNotify && typeof window.KCNativeNotify.setLoggedInEmail === "function") window.KCNativeNotify.setLoggedInEmail("");
    localStorage.removeItem("kc_fcm_bound_email");
    if (typeof window.kcResetTokenSyncGuard === "function") window.kcResetTokenSyncGuard();
  } catch (e) {}
  if (auth) { auth.signOut().catch(function() {}); }
  state.currentUser = null;
  state.adminUnlocked = false;
  state._adminUnlockedByPin = false;
  state.submitSuccessMsg = "";
  if (typeof saveLocalCache === "function") { try { saveLocalCache(); } catch (e) {} }
  renderAll();
  var sm = document.getElementById("submit-modal"); if (sm && sm.classList.contains("open")) renderSubmitModal();
  var am = document.getElementById("admin-modal"); if (am && am.classList.contains("open")) renderAdminStudio();
  showToast("लॉगआउट हो गया ✓");
}

function renderSubmitModal() {
  var body = document.getElementById("submit-body"); if (!body) return;
  if (state.submitSuccessMsg) {
    var lastPoem = state.lastPublishedPoemId ? state.poems.find(function(x) { return x.id === state.lastPublishedPoemId; }) : null;
    body.innerHTML =
      "<div class=\"submit-success-box\">" +
        "<div style=\"font-size:44px;\">🙏✨</div>" +
        "<h3 class=\"font-royal\" style=\"color:var(--primary);\">प्रविष्टि सहेजी गई!</h3>" +
        "<p class=\"font-literary\">" + esc(state.submitSuccessMsg) + "</p>" +
        (function(){ if (!lastPoem) return ""; var _lpc = lastPoem.customCover || lastPoem.aiBhavImage || lastPoem.bhavImage || ""; if ((!_lpc || String(_lpc).indexOf("data:image/svg+xml") === 0) && typeof kcGetOrCreatePoemCover === "function") { _lpc = kcGetOrCreatePoemCover(lastPoem, false, true); } if (!_lpc) return ""; var _lLines = (typeof window.kcGetPoemPosterLines === "function") ? window.kcGetPoemPosterLines(lastPoem) : String(lastPoem.content || "").split(/\r?\n/).map(function(s){return s.trim();}).filter(Boolean).slice(0, 2); var _lPt = (typeof getAllPoetObjects === "function") ? getAllPoetObjects().find(function(x){return x && x.name === lastPoem.poet;}) : null; var _lPtImg = (_lPt && _lPt.photo) ? _lPt.photo : ""; var _lAvHtml = _lPtImg ? ("<img src=\"" + esc(_lPtImg) + "\" alt=\"\" style=\"width:22px;height:22px;border-radius:50%;object-fit:cover;border:1.5px solid #FDE047;\" />") : ("<span style=\"width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FFE8A3;font-size:10px;font-weight:800;border:1.5px solid #FDE047;\">" + esc(String(lastPoem.poet || "क").charAt(0)) + "</span>"); var _lQHtml = _lLines.length ? ("<div style=\"font-family:'Tiro Devanagari Hindi',serif;font-size:11px;line-height:1.45;color:#FFF8E7;text-shadow:0 1px 5px #000;margin:4px auto 6px;padding:4px 8px;border-radius:9px;background:rgba(16,5,9,0.62);border:1px solid rgba(247,220,139,0.34);max-width:94%;\">" + _lLines.map(function(ln, idx){return "<div>" + (idx===0?"“":"") + esc(ln) + (idx===_lLines.length-1?"”":"") + "</div>";}).join("") + "</div>") : ""; return "<div style=\"margin:12px auto;\"><div style=\"font-size:12px; color:var(--primary); font-weight:700; margin-bottom:6px;\">🎨 आपकी रचना का फ़ाइनल भाव-चित्र:</div>" + "<div class=\"kc-reader-real-cover-box\" style=\"max-width:225px; margin:0 auto;\">" + "<img class=\"reader-bhav-img\" src=\"" + esc(_lpc) + "\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'" + esc(lastPoem.id) + "')\" />" + "<div class=\"kc-reader-real-cover-scrim\"></div>" + "<div class=\"kc-reader-real-cover-caption\">" + "<div class=\"kc-reader-real-cover-title\" style=\"font-size:15px;\">" + esc(lastPoem.title || "") + "</div>" + _lQHtml + "<div style=\"display:inline-flex;align-items:center;gap:5px;padding:2.5px 9px 2.5px 3.5px;border-radius:999px;background:rgba(16,5,9,0.86);border:1px solid rgba(247,220,139,0.75);color:#FEF08A;font-size:10.5px;font-weight:800;\">" + _lAvHtml + "<span>" + esc(lastPoem.poet || "काव्य चौपाल") + "</span></div>" + "</div>" + "</div></div>"; })() +
        "<div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\">" +
          (lastPoem ? ("<button class=\"action-btn gold\" onclick=\"closeModal(\'submit-modal\'); openReader(dec(\'" + arg(lastPoem.id) + "\'))\">📜 रचना व भाव-चित्र देखें</button>") : "") +
          "<button class=\"action-btn primary\" onclick=\"closeModal(\'submit-modal\'); openMyCorner()\">🏛️ मेरा कॉर्नर खोलें</button>" +
        "</div>" +
      "</div>";
    return;
  }
  if (!state.currentUser || !state.currentUser.email) {
    var isSignup = state.authMode === "signup";
    body.innerHTML =
      "<div class=\"auth-gate-box\">" +
      "<div style=\"text-align:center; margin-bottom:10px;\"><div style=\"font-size:36px;\">🔐</div><h4 class=\"font-royal\" style=\"font-size:21px; color:var(--primary); margin:4px 0;\">सदस्य एवं रचनाकार लॉगिन</h4><p style=\"font-size:12.5px; color:var(--text-muted); margin:0;\">आपका निजी कॉर्नर, कवि चित्र और रचनाएँ आपके ईमेल खाते से जुड़ेंगी।</p></div>" +
      "<button class=\"google-auth-btn\" onclick=\"signInWithGoogle(\'poet\')\"><span>🔐</span><span>ईमेल व पासवर्ड से लॉगिन करें</span></button>" +
      "<div class=\"auth-divider\">— या ईमेल व पासवर्ड —</div>" +
      "<div class=\"admin-tabs\" style=\"justify-content:center; margin-bottom:10px;\"><button class=\"admin-tab-btn " + (!isSignup ? "active" : "") + "\" onclick=\"setAuthMode(\'login\')\">लॉगिन करें</button><button class=\"admin-tab-btn " + (isSignup ? "active" : "") + "\" onclick=\"setAuthMode(\'signup\')\">नया खाता बनाएँ</button></div>" +
      "<div id=\"member-auth-feedback\" style=\"display:none; padding:10px 12px; border-radius:11px; border:1px solid; font-size:12.5px; font-weight:600; margin-bottom:10px; line-height:1.5;\"></div>" + "<div class=\"field\"><label>ईमेल *</label><input id=\"auth-email-in\" type=\"email\" placeholder=\"उदाहरण: name@gmail.com\" /></div>" + "<div class=\"field\"><label>पासवर्ड (6+ अक्षर) *</label><input id=\"auth-pass-in\" type=\"password\" placeholder=\"पासवर्ड लिखें\" onkeydown=\"if(event.key==='Enter') submitEmailAuthForm()\" />" + "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-top:7px; font-size:12.5px;\"><label style=\"display:inline-flex; align-items:center; gap:6px; margin:0; color:var(--text); font-weight:600; cursor:pointer;\"><input type=\"checkbox\" style=\"width:auto; margin:0;\" onchange=\"togglePasswordVisibility('auth-pass-in', this)\" /> पासवर्ड दिखाएँ</label><button type=\"button\" class=\"sm-btn\" onclick=\"sendForgotPasswordReset('auth-email-in', 'member-auth-feedback')\">🔑 फॉरगेट पासवर्ड</button></div></div>" + "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%;\" onclick=\"submitEmailAuthForm()\">" + (isSignup ? "खाता बनाकर आगे बढ़ें" : "लॉगिन करके आगे बढ़ें") + "</button>" + "</div>";
    return;
  }
  var userEmail = state.currentUser.email;
  var pubPoet = getPoetByEmail(userEmail);
  var pendPoet = getPendingPoetByEmail(userEmail);
  var activePoetObj = pendPoet || pubPoet;
  var genres = getAllGenres();
  var hdrHtml = "<div class=\"account-chip-bar\"><div class=\"account-user-info\"><span>✅</span><div><div class=\"account-email-txt\">" + esc(userEmail) + "</div><div style=\"font-size:11px; color:var(--text-muted);\">" + (activePoetObj ? ("सदस्य: <strong>" + esc(activePoetObj.name) + "</strong>") : "प्रोफ़ाइल अभी नहीं बनी") + "</div></div></div><div style=\"display:flex; gap:6px;\"><button class=\"sm-btn\" onclick=\"closeModal(\'submit-modal\'); openMyCorner()\">🏛️ मेरा कॉर्नर</button><button class=\"sm-btn del\" onclick=\"signOutAccount()\">लॉगआउट</button></div></div>";

  var formHtml = "";
  if (state.submitTab === "poem") {
    var autoMemberNm = (activePoetObj && activePoetObj.name) || (state.currentUser && (state.currentUser.displayName || state.currentUser.name)) || userEmail.split("@")[0];
    {
      var editingPendObj = state.editingMyPendingPoemId ? state.pendingPoems.find(function(x) { return x.id === state.editingMyPendingPoemId; }) : null;
      var editingOwnObj = editingPendObj || (state.editingMyPoemId ? state.poems.find(function(x) { return x.id === state.editingMyPoemId; }) : null);
      var quickInlineProfileFields = (!activePoetObj)
        ? ("<div style=\"padding:9px 11px; border-radius:12px; background:var(--gold-soft); border:1.5px solid var(--gold); margin-bottom:10px;\">" +
            "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">✨ रचना के साथ आपकी कवि प्रोफ़ाइल स्वतः बन जाएगी (या ‘प्रोफ़ाइल व चित्र’ टैब से फ़ोटो जोड़ें):</div>" +
            "<div class=\"two-fields\">" +
              "<div class=\"field\" style=\"margin:0;\"><label>कवि का नाम *</label><input id=\"sub-poem-poet-name\" value=\"" + esc(autoMemberNm) + "\" placeholder=\"आपका साहित्यिक नाम\" /></div>" +
              "<div class=\"field\" style=\"margin:0;\"><label>शहर / स्थान</label><input id=\"sub-poem-poet-city\" value=\"\" placeholder=\"जैसे: लखनऊ, उत्तर प्रदेश\" /></div>" +
            "</div>" +
          "</div>")
        : "";
      formHtml =
        "<div class=\"form-box\">" +
          "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">" + (editingPendObj ? ("✏️ समीक्षाधीन रचना संपादित करें (“" + esc(editingPendObj.title) + "”)") : (editingOwnObj ? ("✏️ अपनी रचना संपादित करें (“" + esc(editingOwnObj.title) + "”)") : ("📜 नई रचना पोस्ट करें (" + esc(autoMemberNm) + ")"))) + "</h4>" +
          quickInlineProfileFields +
          "<div class=\"field\"><label>रचना का शीर्षक *</label><input id=\"sub-poem-title\" value=\"" + esc(editingOwnObj ? editingOwnObj.title : "") + "\" placeholder=\"जैसे: साँझ का दीपक\" /></div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\"><label>विधा चुनें (काव्य एवं गद्य ड्रॉप-डाउन) *</label><select id=\"sub-poem-genre\">" + genres.map(function(g) { return "<option value=\"" + esc(g) + "\" " + ((editingOwnObj && editingOwnObj.genre === g) ? "selected" : "") + ">" + esc(g) + "</option>"; }).join("") + "</select></div>" +
            "<div class=\"field\"><label>मुख्य भाव चुनें (स्वतः भाव चित्र हेतु) *</label><select id=\"sub-poem-mood\" onchange=\"if(window.kcOnPoemMoodChangedSyncGallery)kcOnPoemMoodChangedSyncGallery('sub',this.value)\">" + MOOD_OPTIONS.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + ((editingOwnObj && editingOwnObj.mood === m.id) ? "selected" : "") + ">" + esc(m.label) + "</option>"; }).join("") + "</select></div>" +
            "<div class=\"field\"><label>🌐 रचना की भाषा चुनें *</label><select id=\"sub-poem-lang\">" + (typeof window.kcBuildPoemLanguageOptionsHTML === "function" ? window.kcBuildPoemLanguageOptionsHTML(editingOwnObj ? (editingOwnObj.language || "हिन्दी") : "हिन्दी") : "<option value=\"हिन्दी\">हिन्दी</option>") + "</select></div>" +
            "<div class=\"field\"><label>✍️ कविता फ़ॉन्ट शैली चुनें</label><select id=\"sub-poem-font\">" + [["yatra","✨ यात्रा वन (सारस्वत काव्य लिपि)"],["tiro","📜 तिरो साहित्यिक (क्लासिक)"],["sahitya","📖 साहित्य ग्रंथ"],["rozha","🪔 रोज़ा भव्य"],["modern","🖋️ आधुनिक सुस्पष्ट"]].map(function(f) { var curF = (editingOwnObj && editingOwnObj.fontStyle) || "yatra"; return "<option value=\"" + f[0] + "\" " + (curF === f[0] ? "selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select></div>" +
          "</div>" +
          "<div style=\"margin:6px 0 10px; padding:9px 12px; border-radius:12px; background:var(--gold-soft); border:1.5px dashed var(--gold); font-size:12.5px; font-weight:700; color:var(--primary); line-height:1.55;\">⚠️ महत्वपूर्ण निर्देश: मात्रापतन को ( ' ) चिन्ह से अवश्य दर्शाएँ।<br/><span style=\"font-weight:500; font-size:11.5px; color:var(--text-muted);\">कविता बॉक्स में केवल रचना की पंक्तियाँ लिखें — कठिन शब्दों के अर्थ नीचे दिए अलग बॉक्स में लिखें ताकि छंद व मात्रा-गणना त्रुटिहीन रहे।</span></div>" +
          "<div class=\"field\"><label>संपूर्ण रचना (केवल कविता की पंक्तियाँ) *</label><textarea id=\"sub-poem-content\" style=\"min-height:135px;\" placeholder=\"अपनी कविता, गीत, ग़ज़ल, दोहा, कहानी या लेख यहाँ लिखें (मात्रापतन को ' चिन्ह से दर्शाएँ)...\">" + esc(editingOwnObj ? editingOwnObj.content : "") + "</textarea></div>" +
          "<div class=\"field\"><label>📖 कठिन शब्दों के अर्थ (वैकल्पिक — कविता से पृथक दिखेगा)</label><textarea id=\"sub-poem-glossary\" style=\"min-height:70px;\" placeholder=\"जैसे: ललाट = मस्तक • प्लावन = प्रवाह • अजेय = जिसे जीता न जा सके (कविता के नीचे अलग शब्दार्थ बॉक्स में दिखेगा)\">" + esc(editingOwnObj ? (editingOwnObj.glossary || "") : "") + "</textarea></div>" +
          (typeof window.kcRenderBhavGalleryPickerHtml === "function" ? window.kcRenderBhavGalleryPickerHtml("sub", editingOwnObj ? (editingOwnObj.customCover || editingOwnObj.aiBhavImage || "") : "", editingOwnObj ? (editingOwnObj.coverQuote || "") : "") : "") +
          "<div style=\"font-size:12px; color:var(--text-muted); margin-bottom:10px; line-height:1.55;\">✨ आपकी रचना व संपादन <strong>बिना प्रतीक्षा सीधे काव्य चौपाल पर प्रकाशित</strong> होंगे और चुने हुए भाव के अनुसार सुंदर <strong>भाव चित्र</strong> स्वतः बन जाएगा।<br/>🛡️ प्रकाशन कर आप काव्य चौपाल की <a href=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/terms\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary);font-weight:700;\">सामुदायिक शर्तों</a> व मौलिक साहित्य मानकों से सहमति जताते हैं।</div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"flex:1;\" onclick=\"submitPublicPoem()\">" + (editingOwnObj ? "💾 रचना सीधे अपडेट करें" : "🚀 रचना सीधे प्रकाशित करें व भाव चित्र बनाएँ") + "</button>" +
            (editingOwnObj ? "<button type=\"button\" class=\"sm-btn\" onclick=\"state.editingMyPoemId=null; state.editingMyPendingPoemId=null; state.tempPublicPoemCover=''; renderSubmitModal()\">रद्द करें</button>" : "") +
          "</div>" +
        "</div>";
    }
  } else {
    var curPhoto = state.tempPublicPoetPhoto || (activePoetObj ? activePoetObj.photo : "");
    var curRole = (activePoetObj && activePoetObj.occupation) || "कवि";
    var claimBoxHtml = (!activePoetObj) ? (
      "<div class=\"my-profile-card\" style=\"font-size:12.5px; line-height:1.6;\">" +
        "<div style=\"font-weight:800; color:var(--primary); margin-bottom:3px;\">🛡️ नया सदस्य खाता सुरक्षित बनाएँ</div>" +
        "<div style=\"color:var(--text-muted);\">आप अपने नए ईमेल से नीचे अपना स्वतंत्र कवि खाता बना सकते हैं (एक ही नाम के एक से अधिक कवि हो सकते हैं)। यदि मंच पर पहले से बनी किसी पुरानी प्रोफ़ाइल को इस ईमेल से जुड़वाना हो, तो सुरक्षा हेतु कृपया <b>एडमिन मण्डल</b> से संपर्क करें।</div>" +
      "</div>"
    ) : "";
    formHtml =
      claimBoxHtml +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">✒️ " + (activePoetObj ? "मेरी प्रोफ़ाइल व कवि चित्र संपादित करें" : "नई प्रोफ़ाइल बनाएँ (कवि चित्र सहित)") + "</h4>" +
        "<div class=\"field\"><label>🖼️ कवि चित्र (अपना फ़ोटो अपलोड करें)</label>" +
          "<input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempPublicPoetPhoto', 'pub-poet-photo-prev', 320)\" />" +
          "<div class=\"photo-preview-row\">" +
            "<div class=\"photo-preview-thumb\" id=\"pub-poet-photo-prev\">" + ((!state.tempPublicPoetPhotoCleared && curPhoto) ? ("<img src=\"" + curPhoto + "\">") : "✒️") + "</div>" +
            "<div style=\"flex:1;\"><span style=\"font-size:12px; color:var(--text-muted); display:block;\">यह चित्र आपकी प्रोफ़ाइल, कवि सूची और आपके निजी कॉर्नर में दिखेगा।</span>" + ((!state.tempPublicPoetPhotoCleared && curPhoto) ? "<button type=\"button\" class=\"sm-btn del\" style=\"margin-top:6px;\" onclick=\"state.tempPublicPoetPhoto=''; state.tempPublicPoetPhotoCleared=true; var _p=document.getElementById('pub-poet-photo-prev'); if(_p)_p.innerHTML='✒️'; showToast('चित्र हटाने हेतु चिह्नित — नीचे सहेजें दबाएँ');\">🗑️ चित्र हटाएँ</button>" : "") + "</div>" +
          "</div>" +
        "</div>" +
        "<div class=\"field\"><label>नाम एवं उपनाम *</label><input id=\"sub-poet-name\" value=\"" + esc(activePoetObj ? activePoetObj.name : "") + "\" placeholder=\"जैसे: राहुल द्विवेदी 'स्मित'\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>भूमिका / परिचय श्रेणी (ड्रॉप-डाउन)</label><select id=\"sub-poet-occ\">" + (ROLE_OPTIONS.indexOf(curRole) === -1 ? [curRole].concat(ROLE_OPTIONS) : ROLE_OPTIONS).map(function(r) { return "<option value=\"" + esc(r) + "\" " + (curRole === r ? "selected" : "") + ">" + esc(r) + "</option>"; }).join("") + "</select></div>" +
          "<div class=\"field\"><label>जन्म तिथि / वर्ष</label><input id=\"sub-poet-birth\" value=\"" + esc(activePoetObj ? (activePoetObj.birth || "") : "") + "\" placeholder=\"जैसे: 11 जनवरी 1987\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>मृत्यु तिथि (वैकल्पिक — दिवंगत हेतु)</label><input id=\"sub-poet-death\" value=\"" + esc(activePoetObj ? (activePoetObj.death || "") : "") + "\" placeholder=\"जीवित हों तो खाली छोड़ें\" /></div>" +
          "<div class=\"field\"><label>शिक्षा</label><input id=\"sub-poet-edu\" value=\"" + esc(activePoetObj ? (activePoetObj.education || "") : "") + "\" /></div>" +
        "</div>" +
        buildLocationCascadeHTML("sub-birth", "🏡 जन्म स्थान (देश • प्रदेश • शहर)", activePoetObj ? (activePoetObj.birthPlace || "") : "", activePoetObj ? activePoetObj.birthPlaceObj : null) +
        buildLocationCascadeHTML("sub-curr", "📍 वर्तमान स्थान (देश • प्रदेश • शहर) *", activePoetObj ? (activePoetObj.city || "") : "", activePoetObj ? activePoetObj.cityObj : null) +
        "<div class=\"field\"><label>मोबाइल नम्बर 🔒 (गोपनीय — केवल एडमिन को दिखेगा)</label><input id=\"sub-poet-mobile\" type=\"tel\" value=\"" + esc(activePoetObj ? (activePoetObj.mobile || "") : "") + "\" placeholder=\"आपका मोबाइल नंबर\" /></div>" +
        buildMultiGenreSelectorHTML("sub-poet", activePoetObj ? (activePoetObj.mainGenres || "") : "") +
        "<div class=\"field\"><label>प्रकाशित कृतियाँ</label><input id=\"sub-poet-pubs\" value=\"" + esc(activePoetObj ? (activePoetObj.publications || "") : "") + "\" /></div>" +
        "<div class=\"field\"><label>प्रमुख सम्मान</label><input id=\"sub-poet-awards\" value=\"" + esc(activePoetObj ? (activePoetObj.awards || "") : "") + "\" /></div>" +
        "<div class=\"field\"><label>काव्य-मुद्रा / चुनिंदा पंक्तियाँ</label><textarea id=\"sub-poet-quote\" style=\"min-height:58px;\">" + esc(activePoetObj ? (activePoetObj.quote || "") : "") + "</textarea></div>" +
        "<div class=\"field\"><label>विशेष / संक्षिप्त परिचय</label><textarea id=\"sub-poet-special\" style=\"min-height:64px;\">" + esc(activePoetObj ? (activePoetObj.special || activePoetObj.bio || "") : "") + "</textarea></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer; color:var(--text);\"><input type=\"checkbox\" id=\"sub-poet-hide-views\" " + ((activePoetObj && activePoetObj.hideViews) ? "checked" : "") + " style=\"width:auto; margin:0;\" /><span>👁️ मेरी कविता व प्रोफ़ाइल की ‘देखे जाने की संख्या’ (Views) छिपाएँ</span></label></div>" +
        "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%;\" onclick=\"submitPublicPoet()\">💾 प्रोफ़ाइल व कवि चित्र सहेजें</button>" +
      "</div>";
  }
  body.innerHTML = hdrHtml + "<div class=\"admin-tabs\" style=\"justify-content:center;\"><button class=\"admin-tab-btn " + (state.submitTab === "poem" ? "active" : "") + "\" onclick=\"setSubmitTab('poem')\">📜 रचना लिखें</button><button class=\"admin-tab-btn " + (state.submitTab === "poet" ? "active" : "") + "\" onclick=\"setSubmitTab('poet')\">✒️ " + (activePoetObj ? "प्रोफ़ाइल व चित्र" : "नई प्रोफ़ाइल बनाएँ") + "</button></div>" + formHtml;
}

/* [v25.29] Removed shadowed duplicate editMyOwnPoem (active definition below) */

/* [v25.29] Removed shadowed duplicate editMyPendingPoem (active definition below) */

/* [v25.29] Removed shadowed duplicate submitPublicPoem (active definition below) */

/* [v25.29] Removed shadowed duplicate submitPublicPoet (active definition below) */

function editMyOwnPoem(poemId) {
  var pm = state.poems.find(function(x) { return x.id === poemId; });
  if (!pm) { showToast("रचना नहीं मिली"); return; }
  var em = (state.currentUser && state.currentUser.email || "").toLowerCase().trim();
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var isMine = (pm.ownerEmail && pm.ownerEmail.toLowerCase().trim() === em) || (prof && (pm.poet || "").trim() === (prof.name || "").trim());
  if (!isMine && !state.adminUnlocked) {
    showToast("आप केवल अपनी स्वयं की रचना संपादित कर सकते हैं");
    return;
  }
  state.editingMyPendingPoemId = null;
  state.editingMyPoemId = poemId;
  state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;
  state.submitTab = "poem";
  state.submitSuccessMsg = "";
  var sm = document.getElementById("submit-modal");
  if (sm && !sm.classList.contains("open")) pushAppView("submit");
  if (sm) sm.classList.add("open");
  renderSubmitModal();
}

function editMyPendingPoem(pendId) {
  var pm = state.pendingPoems.find(function(x) { return x.id === pendId; });
  if (!pm) { showToast("समीक्षाधीन रचना नहीं मिली"); return; }
  var em = (state.currentUser && state.currentUser.email || "").toLowerCase().trim();
  if ((pm.ownerEmail || "").toLowerCase().trim() !== em && !state.adminUnlocked) {
    showToast("आप केवल अपनी समीक्षाधीन रचना संपादित कर सकते हैं");
    return;
  }
  state.editingMyPoemId = null;
  state.editingMyPendingPoemId = pendId;
  state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;
  state.submitTab = "poem";
  state.submitSuccessMsg = "";
  var sm = document.getElementById("submit-modal");
  if (sm && !sm.classList.contains("open")) pushAppView("submit");
  if (sm) sm.classList.add("open");
  renderSubmitModal();
}

function submitPublicPoem() {
  var userEmail = state.currentUser && state.currentUser.email;
  var poetObj = getPendingPoetByEmail(userEmail) || getPoetByEmail(userEmail);
  if (!userEmail || !poetObj) { showToast("पहले लॉगिन व प्रोफ़ाइल पूर्ण करें"); return; }
  var title = (document.getElementById("sub-poem-title") || { value: "" }).value.trim();
  var genre = ((document.getElementById("sub-poem-genre") || { value: "" }).value || "").trim() || "कविता";
  var mood = ((document.getElementById("sub-poem-mood") || { value: "" }).value || "").trim() || detectPoemMood("");
  var content = (document.getElementById("sub-poem-content") || { value: "" }).value.trim();
  if (!title || !content) { showToast("शीर्षक और रचना भरें"); return; }

  var existingPendPoem = state.editingMyPendingPoemId ? state.pendingPoems.find(function(x) { return x.id === state.editingMyPendingPoemId; }) : null;
  var targetPubId = existingPendPoem ? (existingPendPoem.targetPublishedId || "") : (state.editingMyPoemId || "");
  var existingPubPoem = targetPubId ? state.poems.find(function(x) { return x.id === targetPubId; }) : null;
  var id = "poem_" + Date.now();
  var pickedPubCov = String(state.tempPublicPoemCover || "").trim();
  var clearedPubCov = !!state.tempPublicPoemCoverCleared && !pickedPubCov;
  var _srcExisting = existingPendPoem || existingPubPoem || null;
  var _exPubPerm = _srcExisting ? window.kcGetPermanentCoverUrl(_srcExisting) : "";
  var _chosenPubCov = clearedPubCov ? "" : (pickedPubCov || _exPubPerm || "");
  var _chosenPubIsData = _chosenPubCov.indexOf("data:image/") === 0;
  var autoImg = (_chosenPubCov && !_chosenPubIsData) ? _chosenPubCov : generateAutoBhavImage({ id: id, title: title, poet: poetObj.name, genre: genre, mood: mood, content: content });
  var item = {
    id: id,
    targetPublishedId: existingPubPoem ? existingPubPoem.id : "",
    title: title,
    poet: poetObj.name,
    genre: genre,
    language: ((document.getElementById("sub-poem-lang") || { value: "हिन्दी" }).value || "हिन्दी").trim(),
    mood: mood,
    fontStyle: ((document.getElementById("sub-poem-font") || { value: "yatra" }).value || "yatra"),
    customCover: _chosenPubCov,
    aiBhavImage: (_chosenPubCov && !_chosenPubIsData) ? _chosenPubCov : "",
    isCustomUploadedCover: !!_chosenPubCov,
    coverLocked: !!_chosenPubCov,
    coverQuote: ((document.getElementById("kc-cover-quote-sub") || { value: "" }).value || "").trim(),
    bhavImage: autoImg,
    content: content,
    ownerEmail: userEmail,
    createdAt: Date.now()
  };

  var pendId = existingPendPoem ? existingPendPoem.id : ("pend_poem_" + Date.now());
  var pendItem = Object.assign({}, item, { id: pendId, submittedAt: Date.now() });
  state.tempPublicPoemCover = "";
  state.tempPublicPoemCoverCleared = false;
  if (_chosenPubIsData && typeof window.kcUploadToFreeMediaVault === "function" && typeof window.kcDataUrlToBlob === "function") {
    try {
      var _pb = window.kcDataUrlToBlob(_chosenPubCov);
      if (_pb) window.kcUploadToFreeMediaVault(_pb, "kavya_chaupal/covers", pendId + ".jpg").then(function(r) {
        if (r && r.url) {
          pendItem.customCover = r.url; pendItem.aiBhavImage = r.url; pendItem.bhavImage = r.url; pendItem.coverLocked = true;
          cloudSaveDoc("pending_poems", pendId, pendItem).catch(function() {});
        }
      }).catch(function() {});
    } catch (e) {}
  }
  if (existingPendPoem) {
    state.pendingPoems = state.pendingPoems.map(function(x) { return x.id === pendId ? pendItem : x; });
  } else {
    state.pendingPoems.unshift(pendItem);
  }
  state.lastPublishedPoemId = "";
  state.editingMyPoemId = null;
  state.editingMyPendingPoemId = null;
  cloudSaveDoc("pending_poems", pendId, pendItem).then(function() {
    pushNotification(
      existingPendPoem ? ("समीक्षाधीन रचना अपडेट हुई: “" + title + "”") : (existingPubPoem ? ("रचना संपादन स्वीकृति हेतु प्राप्त: “" + title + "”") : ("नई रचना स्वीकृति हेतु प्राप्त: “" + title + "”")),
      poetObj.name + " • " + genre + " (" + mood + ")",
      "approval",
      pendId,
      ""
    );
    state.submitSuccessMsg = existingPendPoem
      ? ("आपकी समीक्षाधीन रचना “" + title + "” सफलतापूर्वक अपडेट कर दी गई है। एडमिन स्वीकृति मिलते ही यह प्रकाशित हो जाएगी।")
      : (existingPubPoem
        ? ("आपकी संपादित रचना “" + title + "” एडमिन स्वीकृति के लिए भेज दी गई है। स्वीकृति मिलते ही यह प्रकाशित हो जाएगी।")
        : ("आपकी रचना “" + title + "” और स्वतः निर्मित भाव-चित्र एडमिन मण्डल के पास प्रिव्यू एवं स्वीकृति हेतु भेज दिए गए हैं।"));
    renderAll();
    renderSubmitModal();
    showToast(existingPendPoem ? "समीक्षाधीन रचना अपडेट हुई ✓" : "रचना स्वीकृति हेतु भेजी गई ⏳");
  });
}

function submitPublicPoet() {
  var userEmail = state.currentUser && state.currentUser.email;
  if (!userEmail) { showToast("पहले लॉगिन करें"); return; }
  var name = (document.getElementById("sub-poet-name") || { value: "" }).value.trim();
  var birthLoc = readLocationCascadeValue("sub-birth");
  var currLoc = readLocationCascadeValue("sub-curr");
  var city = currLoc.formatted;
  if (!name || !city) { showToast("कृपया नाम और वर्तमान स्थान (शहर) चुनें"); return; }
  var existingPub = getPoetByEmail(userEmail);
  var id = existingPub ? existingPub.id : ("poet_" + Date.now());
  var finalPhoto = state.tempPublicPoetPhoto || (existingPub && existingPub.photo) || "";
  var item = {
    id: id,
    ownerEmail: userEmail,
    name: name,
    birthPlace: birthLoc.formatted,
    birthPlaceObj: birthLoc.obj,
    city: city,
    cityObj: currLoc.obj,
    mobile: (document.getElementById("sub-poet-mobile") || { value: "" }).value.trim(),
    birth: (document.getElementById("sub-poet-birth") || { value: "" }).value.trim(),
    death: (document.getElementById("sub-poet-death") || { value: "" }).value.trim(),
    education: (document.getElementById("sub-poet-edu") || { value: "" }).value.trim(),
    occupation: (document.getElementById("sub-poet-occ") || { value: "" }).value.trim(),
    mainGenres: readMultiGenreSelectorValue("sub-poet"),
    publications: (document.getElementById("sub-poet-pubs") || { value: "" }).value.trim(),
    awards: (document.getElementById("sub-poet-awards") || { value: "" }).value.trim(),
    quote: (document.getElementById("sub-poet-quote") || { value: "" }).value.trim(),
    special: (document.getElementById("sub-poet-special") || { value: "" }).value.trim(),
    photo: finalPhoto,
    bio: "",
    views: Number((existingPub && existingPub.views) || 0),
    joinedAt: Number((existingPub && (existingPub.joinedAt || existingPub.createdAt)) || Date.now()),
    createdAt: Number((existingPub && existingPub.createdAt) || Date.now()),
    hideViews: !!((document.getElementById("sub-poet-hide-views") || { checked: false }).checked)
  };
  var existingPend = getPendingPoetByEmail(userEmail);
  var pendId = existingPend ? existingPend.id : ("pend_poet_" + Date.now());
  var pendItem = Object.assign({}, item, { id: pendId, submittedAt: Date.now() });
  var pIdx = state.pendingPoets.findIndex(function(x) { return x.id === pendId; });
  if (pIdx >= 0) state.pendingPoets[pIdx] = pendItem; else state.pendingPoets.unshift(pendItem);
  kcSaveOwnLocalProfileByEmail(userEmail, pendItem);
  saveLocalCache(true);
  state.lastPublishedPoemId = "";
  state.tempPublicPoetPhoto = "";
  state.submitSuccessMsg = name + " जी, आपकी प्रोफ़ाइल सहेजी गई और एडमिन स्वीकृति हेतु भेज दी गई है — अब आप तुरंत ‘📜 रचना पोस्ट करें’ टैब से अपनी कविता लिख सकते हैं!";
  state.submitTab = "poem";
  renderAll();
  renderSubmitModal();
  showToast("✅ प्रोफ़ाइल बन गई — अब आप तुरंत रचना पोस्ट कर सकते हैं ✨");
  cloudSaveDoc("pending_poets", pendId, pendItem).then(function() {
    pushNotification("नया कवि परिचय स्वीकृति हेतु प्राप्त: " + name, (item.occupation || "रचनाकार") + " • " + city, "approval", pendId, "");
  });
}

function openAdminSubmissionPreview(kind, id) {
  var body = document.getElementById("admin-preview-body");
  var titleEl = document.getElementById("admin-preview-title");
  if (!body) return;
  if (kind === "poem") {
    var p = state.pendingPoems.find(function(x) { return x.id === id; });
    if (!p) return;
    if (titleEl) titleEl.textContent = "👁️ रचना का पूर्ण प्रिव्यू";
    var genres = getAllGenres();
    var autoImg = p.bhavImage || generateAutoBhavImage(p);
    body.innerHTML =
      "<div class=\"reader-paper\" style=\"margin-bottom:14px;\">" +
        "<div style=\"display:flex; justify-content:center; gap:6px; flex-wrap:wrap;\">" +
          "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
          (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
        "</div>" +
        "<h2 class=\"reader-poem-title\">" + esc(p.title) + "</h2>" +
        "<div style=\"font-weight:700; color:var(--primary); margin-bottom:10px;\">✒️ " + esc(p.poet) + (p.ownerEmail ? (" (" + esc(p.ownerEmail) + ")") : "") + "</div>" +
        (autoImg ? ("<img class=\"reader-bhav-img\" src=\"" + autoImg + "\" alt=\"भाव चित्र प्रिव्यू\" />") : "") +
        "<div class=\"reader-text\" style=\"font-size:17px;\">" + esc(p.content) + "</div>" +
      "</div>" +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">✏️ स्वीकृति से पूर्व सुधार (वैकल्पिक)</h4>" +
        "<div class=\"field\"><label>शीर्षक</label><input id=\"prev-edit-ptitle\" value=\"" + esc(p.title) + "\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>विधा</label><select id=\"prev-edit-pgenre\">" + genres.map(function(g) { return "<option value=\"" + esc(g) + "\" " + (p.genre === g ? "selected" : "") + ">" + esc(g) + "</option>"; }).join("") + "</select></div>" +
          "<div class=\"field\"><label>भाव</label><select id=\"prev-edit-pmood\">" + MOOD_OPTIONS.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + (p.mood === m.id ? "selected" : "") + ">" + esc(m.label) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        "<div class=\"field\"><label>रचना पाठ</label><textarea id=\"prev-edit-pcontent\" style=\"min-height:130px;\">" + esc(p.content) + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button class=\"sm-btn\" onclick=\"savePreviewPendingPoem(dec(\'" + arg(p.id) + "\'))\">💾 प्रिव्यू अपडेट करें</button>" +
          "<button class=\"btn-approve\" onclick=\"savePreviewPendingPoem(dec(\'" + arg(p.id) + "\'), true)\">✅ सहेजें व प्रकाशित करें</button>" +
          "<button class=\"btn-reject\" onclick=\"closeModal(\'admin-preview-modal\'); rejectPendingPoem(dec(\'" + arg(p.id) + "\'))\">❌ अस्वीकार करें</button>" +
        "</div>" +
      "</div>";
  } else {
    var pt = state.pendingPoets.find(function(x) { return x.id === id; });
    if (!pt) return;
    if (titleEl) titleEl.textContent = "👁️ कवि परिचय का पूर्ण प्रिव्यू";
    var _pdPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
    var av = _pdPh ? ("<img src=\"" + _pdPh + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
    body.innerHTML =
      "<div class=\"profile-hero\">" +
        "<div class=\"profile-top\">" +
          "<div class=\"avatar-lg\">" + av + "</div>" +
          "<div>" +
            "<h2 class=\"profile-name\">" + esc(pt.name) + "</h2>" +
            (pt.occupation ? ("<div class=\"profile-sub\" style=\"color:#FCE29A; font-weight:600;\">" + esc(pt.occupation) + "</div>") : "") +
            "<div class=\"profile-sub\">📍 " + esc(pt.city || "") + "</div>" +
            (pt.ownerEmail ? ("<div style=\"font-size:11.5px; color:rgba(255,248,234,0.8); margin-top:3px;\">✉️ " + esc(pt.ownerEmail) + "</div>") : "") +
          "</div>" +
        "</div>" +
        (pt.quote ? ("<div class=\"profile-quote\">“" + esc(pt.quote) + "”</div>") : "") +
      "</div>" +
      renderStructuredBioCard(pt, "सदस्य का संपूर्ण विवरण प्रिव्यू", true) +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">✏️ स्वीकृति से पूर्व सुधार (वैकल्पिक)</h4>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>नाम</label><input id=\"prev-edit-ptname\" value=\"" + esc(pt.name) + "\" /></div>" +
          "<div class=\"field\"><label>स्थान</label><input id=\"prev-edit-ptcity\" value=\"" + esc(pt.city || "") + "\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>भूमिका</label><input id=\"prev-edit-ptocc\" value=\"" + esc(pt.occupation || "") + "\" /></div>" +
          "<div class=\"field\"><label>मुख्य विधा</label><input id=\"prev-edit-ptgen\" value=\"" + esc(pt.mainGenres || "") + "\" /></div>" +
        "</div>" +
        "<div class=\"field\"><label>विशेष / परिचय</label><textarea id=\"prev-edit-ptspec\" style=\"min-height:68px;\">" + esc(pt.special || pt.bio || "") + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button class=\"sm-btn\" onclick=\"savePreviewPendingPoet(dec(\'" + arg(pt.id) + "\'))\">💾 प्रिव्यू अपडेट करें</button>" +
          "<button class=\"btn-approve\" onclick=\"savePreviewPendingPoet(dec(\'" + arg(pt.id) + "\'), true)\">✅ सहेजें व प्रकाशित करें</button>" +
          "<button class=\"btn-reject\" onclick=\"closeModal(\'admin-preview-modal\'); rejectPendingPoet(dec(\'" + arg(pt.id) + "\'))\">❌ अस्वीकार करें</button>" +
        "</div>" +
      "</div>";
  }
  if (!document.getElementById("admin-preview-modal").classList.contains("open")) pushAppView("admprev");
  document.getElementById("admin-preview-modal").classList.add("open");
}

function savePreviewPendingPoem(id, andApprove) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var p = state.pendingPoems.find(function(x) { return x.id === id; });
  if (!p) return;
  p.title = ((document.getElementById("prev-edit-ptitle") || { value: p.title }).value || "").trim() || p.title;
  p.genre = ((document.getElementById("prev-edit-pgenre") || { value: p.genre }).value || "").trim() || p.genre;
  p.mood = ((document.getElementById("prev-edit-pmood") || { value: p.mood }).value || "").trim() || p.mood;
  p.content = ((document.getElementById("prev-edit-pcontent") || { value: p.content }).value || "").trim() || p.content;
  p.bhavImage = generateAutoBhavImage(p);
  cloudSaveDoc("pending_poems", id, p).then(function() {
    if (andApprove) {
      closeModal("admin-preview-modal");
      approvePendingPoem(id);
    } else {
      openAdminSubmissionPreview("poem", id);
      renderAdminStudio();
      showToast("प्रिव्यू अपडेट हुआ ✓");
    }
  });
}

function savePreviewPendingPoet(id, andApprove) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var pt = state.pendingPoets.find(function(x) { return x.id === id; });
  if (!pt) return;
  pt.name = ((document.getElementById("prev-edit-ptname") || { value: pt.name }).value || "").trim() || pt.name;
  pt.city = ((document.getElementById("prev-edit-ptcity") || { value: pt.city }).value || "").trim() || pt.city;
  pt.occupation = ((document.getElementById("prev-edit-ptocc") || { value: pt.occupation }).value || "").trim();
  pt.mainGenres = ((document.getElementById("prev-edit-ptgen") || { value: pt.mainGenres }).value || "").trim();
  pt.special = ((document.getElementById("prev-edit-ptspec") || { value: pt.special }).value || "").trim();
  cloudSaveDoc("pending_poets", id, pt).then(function() {
    if (andApprove) {
      closeModal("admin-preview-modal");
      approvePendingPoet(id);
    } else {
      openAdminSubmissionPreview("poet", id);
      renderAdminStudio();
      showToast("प्रिव्यू अपडेट हुआ ✓");
    }
  });
}

function approvePendingPoem(id) {
  var p = state.pendingPoems.find(function(x) { return x.id === id; }); if (!p) return;
  var exPub = p.targetPublishedId ? state.poems.find(function(x) { return x.id === p.targetPublishedId; }) : null;
  var newId = exPub ? exPub.id : ("poem_" + Date.now());
  var _pCov = window.kcGetPermanentCoverUrl(p);
  var _exCov = exPub ? window.kcGetPermanentCoverUrl(exPub) : "";
  var _lockedCov = _pCov || _exCov || "";
  var _lockedIsData = _lockedCov.indexOf("data:image/") === 0;
  var autoImg = (_lockedCov && !_lockedIsData) ? _lockedCov : (p.bhavImage || generateAutoBhavImage(p));
  var pub = Object.assign({}, exPub || {}, {
    id: newId,
    title: p.title,
    poet: p.poet,
    genre: p.genre || "कविता",
    language: p.language || (exPub && exPub.language) || "हिन्दी",
    mood: p.mood || detectPoemMood(p.content),
    fontStyle: p.fontStyle || (exPub && exPub.fontStyle) || "yatra",
    customCover: _lockedCov,
    aiBhavImage: (_lockedCov && !_lockedIsData) ? _lockedCov : ((exPub && exPub.aiBhavImage) || ""),
    isCustomUploadedCover: !!(_lockedCov || p.isCustomUploadedCover || (exPub && exPub.isCustomUploadedCover)),
    coverLocked: !!_lockedCov,
    coverQuote: p.coverQuote || (exPub && exPub.coverQuote) || "",
    bhavImage: autoImg,
    content: p.content,
    ownerEmail: p.ownerEmail || (exPub && exPub.ownerEmail) || "",
    views: Number((exPub && exPub.views) || 0),
    daad: (exPub && exPub.daad) || {},
    createdAt: exPub ? exPub.createdAt : Date.now(),
    updatedAt: Date.now()
  });
  if (exPub) {
    state.poems = state.poems.map(function(x) { return x.id === newId ? pub : x; });
  } else {
    state.poems.unshift(pub);
  }
  state.pendingPoems = state.pendingPoems.filter(function(x) { return x.id !== id; });
  Promise.all([cloudSaveDoc("poems", newId, pub), cloudDeleteDoc("pending_poems", id)]).then(function() {
    if (pub.ownerEmail) {
      pushNotification("✅ आपकी रचना स्वीकृत व प्रकाशित: “" + pub.title + "”", "आपकी रचना काव्य चौपाल पर प्रकाशित हो चुकी है — पढ़ने के लिए टैप करें।", "poem", newId, pub.ownerEmail);
    }
    if (!exPub) {
      pushNotification("📜 नई रचना प्रकाशित: “" + pub.title + "”", pub.poet + " (" + (pub.genre || "काव्य") + ")", "poem", newId, "");
    }
    if (_lockedCov && _lockedIsData) { setTimeout(function() { kcPersistUploadedCoverToWorkerKv(newId, _lockedCov, pub); }, 250); }
    else if (!_lockedCov && typeof window.kcGenerateTrueAiBhavCover === "function") { setTimeout(function() { window.kcGenerateTrueAiBhavCover(newId, { silent: true }); }, 400); }
    renderAll(); renderAdminStudio(); showToast("रचना प्रकाशित हुई ✅");
  });
}
function rejectPendingPoem(id) {
  state.pendingPoems = state.pendingPoems.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("pending_poems", id).then(function() { renderAll(); renderAdminStudio(); showToast("अस्वीकृत"); });
}

function approvePendingPoet(id) {
  var pt = state.pendingPoets.find(function(x) { return x.id === id; }); if (!pt) return;
  var existing = state.poets.find(function(x) { return x.name.trim() === pt.name.trim(); });
  var tid = existing ? existing.id : ("poet_" + Date.now());
  var pub = {
    id: tid,
    name: pt.name,
    ownerEmail: (pt.ownerEmail || (existing && existing.ownerEmail) || "").toLowerCase().trim(),
    mobile: pt.mobile || (existing && existing.mobile) || "",
    birth: pt.birth || (existing && existing.birth) || "",
    death: pt.death || (existing && existing.death) || "",
    birthPlace: pt.birthPlace || (existing && existing.birthPlace) || "",
    birthPlaceObj: pt.birthPlaceObj || (existing && existing.birthPlaceObj) || null,
    city: pt.city || (existing && existing.city) || "",
    cityObj: pt.cityObj || (existing && existing.cityObj) || null,
    education: pt.education || (existing && existing.education) || "",
    occupation: pt.occupation || (existing && existing.occupation) || "",
    mainGenres: pt.mainGenres || (existing && existing.mainGenres) || "",
    publications: pt.publications || (existing && existing.publications) || "",
    awards: pt.awards || (existing && existing.awards) || "",
    quote: pt.quote || (existing && existing.quote) || "",
    special: pt.special || (existing && existing.special) || "",
    photo: pt.photo || (existing && existing.photo) || "",
    bio: "",
    views: Number((existing && existing.views) || pt.views || 0),
    joinedAt: Number((existing && (existing.joinedAt || existing.createdAt)) || pt.joinedAt || pt.submittedAt || Date.now()),
    createdAt: Number((existing && existing.createdAt) || pt.createdAt || pt.submittedAt || Date.now()),
    hideViews: !!(pt.hideViews !== undefined ? pt.hideViews : (existing && existing.hideViews))
  };
  if (existing) state.poets = state.poets.map(function(x) { return x.id === tid ? pub : x; }); else state.poets.push(pub);
  state.pendingPoets = state.pendingPoets.filter(function(x) { return x.id !== id; });
  syncPoetToLinkedAdmin(pub);
  Promise.all([cloudSaveDoc("poets", tid, pub), cloudDeleteDoc("pending_poets", id)]).then(function() {
    if (pub.ownerEmail) {
      pushNotification("आपकी कवि प्रोफ़ाइल स्वीकृत हुई ✅", pub.name + " जी, आपकी प्रोफ़ाइल व चित्र काव्य चौपाल पर प्रकाशित हो चुके हैं।", "poet_profile", pub.name, pub.ownerEmail);
    }
    renderAll(); renderAdminStudio(); showToast("कवि प्रोफ़ाइल प्रकाशित हुई ✅");
  });
}
function rejectPendingPoet(id) {
  state.pendingPoets = state.pendingPoets.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("pending_poets", id).then(function() { renderAll(); renderAdminStudio(); showToast("अस्वीकृत"); });
}

var HINDI_RIDDLES = [
  { q: "“रहिमन पानी राखिए, बिन पानी सब सून। पानी गए न ऊबरै, _____ मानुस चून॥”", opts: ["मोती", "हीरा", "सोना", "काया"], ans: 0, note: "रहीम दास जी का प्रसिद्ध दोहा: 'मोती, मानुस, चून'।" },
  { q: "‘दोहा’ छंद के विषम चरणों में कितनी मात्राएँ होती हैं?", opts: ["11 मात्राएँ", "13 मात्राएँ", "16 मात्राएँ", "12 मात्राएँ"], ans: 1, note: "दोहा के विषम चरणों में 13 और सम चरणों में 11 मात्राएँ होती हैं।" }
];
function renderDailyRiddle() {
  var wrap = document.getElementById("daily-riddle-wrap"); if (!wrap) return;
  var r = HINDI_RIDDLES[state.riddleIdx % HINDI_RIDDLES.length];
  var labels = ["क", "ख", "ग", "घ"];
  wrap.innerHTML = "<div class=\"riddle-card\"><div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;\"><span class=\"genre-tag\">🧩 आज की काव्य-पहेली</span><button class=\"sm-btn\" onclick=\"nextDailyRiddle()\">अगली →</button></div><div class=\"font-literary\" style=\"font-size:14.5px; font-weight:600;\">" + esc(r.q) + "</div><div class=\"riddle-opts\">" + r.opts.map(function(opt, idx) {
    var cls = state.riddleAnswered !== null ? (idx === r.ans ? "correct" : (idx === state.riddleAnswered ? "wrong" : "")) : "";
    return "<button class=\"riddle-opt-btn " + cls + "\" onclick=\"answerDailyRiddle(" + idx + ")\">" + labels[idx] + ". " + esc(opt) + "</button>";
  }).join("") + "</div>" + (state.riddleAnswered !== null ? ("<div style=\"margin-top:8px; font-size:12.5px; color:var(--primary); font-weight:600;\">💡 " + esc(r.note) + "</div>") : "") + "</div>";
}
function answerDailyRiddle(idx) { state.riddleAnswered = idx; renderDailyRiddle(); }
function nextDailyRiddle() { state.riddleIdx = (state.riddleIdx + 1) % HINDI_RIDDLES.length; state.riddleAnswered = null; renderDailyRiddle(); }

var chhandHubTab = "ganak";
var openDropTapIds = {};
var filterChhandId = "";

var MATRIK_CHHAND_DATA = [
  {
    id: "m_doha",
    name: "दोहा (अर्द्धसम मात्रिक)",
    sub: "विषम चरण 13 + सम चरण 11 = 24 मात्रा • अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २)",
    def: "दोहा अर्द्धसम मात्रिक छंद है। इसके विषम चरणों (प्रथम व तृतीय) में 13-13 और सम चरणों (द्वितीय व चतुर्थ) में 11-11 मात्राएँ होती हैं। दल के भीतर 13 और 11 पर यति होती है।",
    rule: "• विषम चरण (1 व 3): 13-13 मात्राएँ; सम चरण (2 व 4): 11-11 मात्राएँ।\n• मापनी/लय: सम चरण के अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २) और दोनों दलों में समतुकांतता (तुक)।",
    workLabel: "मात्रा गणना उदाहरण (13 + 11)",
    workText: "रहिमन धागा प्रेम का, मत तोरौ चटकाय।\nर(1)हि(1)म(1)न(1) धा(2)गा(2) प्रे(2)म(1) का(2) = 13 • म(1)त(1) तो(2)रौ(2) च(1)ट(1)का(2)य(1) = 11",
    moreEx: [
      "बड़ा हुआ तो क्या हुआ, जैसे पेड़ खजूर।\nपंथी को छाया नहीं, फल लागैं अति दूर।।",
      "ऐसी बानी बोलिए, मन का आपा खोय।\nऔरन को सीतल करै, आपहुँ सीतल होय॥"
    ]
  },
  {
    id: "m_soratha",
    name: "सोरठा (अर्द्धसम मात्रिक)",
    sub: "विषम चरण 11 + सम चरण 13 = 24 मात्रा • दोहा का प्रतिलोम रूप",
    def: "सोरठा अर्द्धसम मात्रिक छंद है जो दोहा का उलटा रूप माना जाता है। इसके विषम चरणों (1 व 3) में 11-11 और सम चरणों (2 व 4) में 13-13 मात्राएँ होती हैं।",
    rule: "• विषम चरण (1 व 3): 11-11 मात्राएँ; सम चरण (2 व 4): 13-13 मात्राएँ।\n• दोहा से मुख्य अंतर: दोहा में 13+11 होता है जबकि सोरठा में 11+13; प्रायः विषम चरणों के अंत में तुक मिलती है।",
    workLabel: "मात्रा गणना उदाहरण (11 + 13)",
    workText: "जो सुमिरत सिधि होइ, गन नायक करिबर बदन।\nजो(2) सु(1)मि(1)र(1)त(1) सि(1)धि(1) हो(2)इ(1) = 11 • ग(1)न(1) ना(2)य(1)क(1) क(1)रि(1)ब(1)र(1) ब(1)द(1)न(1) = 13",
    moreEx: [
      "मूक होइ वाचाल, पंगु चढ़इ गिरिवर गहन।\nजासु कृपा सु दयाल, द्रवहु सकल कलिमल दहन॥"
    ]
  },
  {
    id: "m_chaupai",
    name: "चौपाई (सम मात्रिक)",
    sub: "प्रत्येक चरण में 16 मात्राएँ • अंत में जगण (१ २ १) व तगण (२ २ १) से बचाव",
    def: "चौपाई सम मात्रिक छंद है जिसके प्रत्येक चरण में 16-16 मात्राएँ होती हैं और चरणांत में यति होती है। एक चौपाई में 4 चरण (2 तुकांत दल) होते हैं।",
    rule: "• प्रत्येक चरण में ठीक 16 मात्राएँ (दो-दो चरण प्रायः समान तुकांत होते हैं)।\n• शास्त्रीय विधान: चरणांत में जगण (१ २ १) या तगण (२ २ १) से बचें।",
    workLabel: "मात्रा गणना उदाहरण (16 मात्रा)",
    workText: "बंदउँ गुरु पद पदुम परागा।\nबं(2)द(1)उँ(1) गु(1)रु(1) प(1)द(1) प(1)दु(1)म(1) प(1)रा(2)गा(2) = 16",
    moreEx: [
      "सुरुचि सुबास सरस अनुरागा।",
      "मंगल भवन अमंगल हारी। द्रवहु सुदसरथ अजिर बिहारी।।"
    ]
  },
  {
    id: "m_chaupai_hindi",
    name: "हिंदी चौपाई (सम मात्रिक)",
    sub: "15 मात्रा प्रति चरण • अंत में गुरु-लघु (२ १)",
    def: "आधुनिक हिंदी छंद-शास्त्र में 15 मात्राओं वाली 'हिंदी चौपाई' का भी विधान मिलता है, जिसके चरणांत में प्रायः गुरु-लघु (२ १) आता है।",
    rule: "• प्रत्येक चरण में 15 मात्राएँ।\n• चरणांत में प्रायः गुरु-लघु (२ १) की लय।",
    workLabel: "मात्रा गणना उदाहरण (15 मात्रा)",
    workText: "करहु कृपा रघुनायक जान।\nहरहु सकल दुख दीन निदान॥",
    moreEx: ["सफल करहु मम जीवन गान।"]
  },
  {
    id: "m_arill",
    name: "अरिल्ल (सम मात्रिक)",
    sub: "16 मात्रा प्रति चरण • 11 पर यति व जगणांत/भगणांत लय",
    def: "अरिल्ल 16 मात्राओं का सम मात्रिक छंद है जिसमें 11 मात्राओं पर यति और चरणांत में जगण (१ २ १) या भगण (२ १ १) की लय मिलती है।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ (11 मात्रा पर यति)।\n• चरणांत में जगण (१ २ १) या भगण (२ १ १) का प्रयोग।",
    workLabel: "मात्रा गणना उदाहरण (16 मात्रा)",
    workText: "प्रात समय रघुबर उठि जाई।\n16 मात्रा • 11 मात्रा पर यति",
    moreEx: ["सकल लोक में कीर्ति छवाई।"]
  },
  {
    id: "m_rola",
    name: "रोला (सम मात्रिक)",
    sub: "24 मात्राएँ • 11 व 13 पर यति",
    def: "रोला सम मात्रिक छंद है जिसकी प्रत्येक पंक्ति में 24-24 मात्राएँ होती हैं तथा 11वीं और 13वीं मात्रा पर यति होती है।",
    rule: "• प्रत्येक पंक्ति में कुल 24 मात्राएँ (11 + 13 पर यति)।\n• दो-दो पंक्तियों की तुक मिलना आवश्यक।",
    workLabel: "मात्रा गणना उदाहरण (11 + 13 = 24)",
    workText: "नीलांबर परिधान, हरित पट पर सुंदर है।\nनी(2)लां(2)ब(1)र(1) प(1)रि(1)धा(2)न(1) = 11 • ह(1)रि(1)त(1) प(1)ट(1) प(1)र(1) सुं(2)द(1)र(1) है(2) = 13",
    moreEx: ["सूर्य-चंद्र युग मुकुट, मेखला रत्नाकर है।"]
  },
  {
    id: "m_gitika",
    name: "गीतिका (सम मात्रिक)",
    sub: "26 मात्राएँ • 14 व 12 पर यति • अंत में लघु-गुरु (१ २)",
    def: "गीतिका सम मात्रिक छंद है जिसमें प्रत्येक चरण में 26 मात्राएँ होती हैं और 14 तथा 12 मात्राओं पर यति होती है। अंत में लघु-गुरु (१ २) होता है।",
    rule: "• प्रत्येक चरण में 26 मात्राएँ (14 + 12 पर यति)।\n• चरणांत में लघु-गुरु (१ २) का विधान।",
    workLabel: "मात्रा गणना उदाहरण (14 + 12 = 26)",
    workText: "हे प्रभो आनंददाता, ज्ञान हमको दीजिए।\n14 मात्रा + 12 मात्रा = 26 मात्रा",
    moreEx: ["शीघ्र सारे दुर्गुणों को, दूर हमसे कीजिए।"]
  },
  {
    id: "m_sargitika",
    name: "सरसी / कबीर छंद (27 मात्रा • सम मात्रिक)",
    sub: "27 मात्रा • 16 + 11 पर यति • अंत में गुरु-लघु (२ १)",
    def: "सरसी (कबीर / सुमंदर) 27 मात्राओं का सम मात्रिक छंद है जिसमें 16 और 11 मात्राओं पर यति तथा चरणांत में गुरु-लघु (२ १) का विधान होता है। (सूक्ष्म अंतर: सार छंद 28 मात्रा व अंत २२ का होता है।)",
    rule: "• प्रत्येक चरण में 27 मात्राएँ (16 + 11 पर यति)।\n• चरणांत में गुरु-लघु (२ १) अनिवार्य।",
    workLabel: "मात्रा गणना उदाहरण (16 + 11 = 27)",
    workText: "सत्य अहिंसा करुणा का पथ, लाता नित्य प्रकाश।\nप्रेम सुधा रस बरसे जग में, मन में उगे हुलास॥\n16 मात्रा + 11 मात्रा = 27 मात्रा",
    moreEx: ["नव विहान की स्वर्ण किरण से, होता मधुर विकास।"]
  },
  {
    id: "m_harigitika",
    name: "हरिगीतिका (सम मात्रिक)",
    sub: "28 मात्राएँ • 16 व 12 पर यति • अंत में लघु-गुरु (१ २)",
    def: "हरिगीतिका सम मात्रिक छंद है जिसके प्रत्येक चरण में 28 मात्राएँ होती हैं और 16 व 12 मात्राओं पर यति होती है। अंत में लघु-गुरु (१ २) होता है।",
    rule: "• प्रत्येक चरण में 28 मात्राएँ (16 + 12 पर यति)।\n• चरणांत में लघु-गुरु (१ २) का विधान।",
    workLabel: "मात्रा गणना उदाहरण (16 + 12 = 28)",
    workText: "कहते हुए यूँ उत्तरा के नेत्र जल से भर गए।\n16 मात्रा पर प्रथम यति + 12 मात्रा पर द्वितीय यति = 28 मात्रा",
    moreEx: ["हरि शरण प्राणी जे भये कहु, है तिन्हे भव भीतिका।"]
  },
  {
    id: "m_ullala",
    name: "उल्लाला (अर्द्धसम मात्रिक)",
    sub: "15 + 13 = 28 मात्रा (या 13 + 13 = 26 मात्रा)",
    def: "उल्लाला अर्द्धसम मात्रिक छंद है जिसके विषम चरण में 15 और सम चरण में 13 मात्राएँ (कुल 28) होती हैं; कुछ ग्रंथों में 13+13 (26) का भेद भी मिलता है।",
    rule: "• विषम चरण: 15 मात्रा; सम चरण: 13 मात्रा (कुल 28)।\n• अथवा सम मात्रिक रूप में 13 + 13 = 26 मात्रा।",
    workLabel: "मात्रा गणना उदाहरण (15 + 13 = 28)",
    workText: "करते अभिषेक पयोद हैं, बलिहारी इस वेष की।\n15 मात्रा + 13 मात्रा = 28 मात्रा",
    moreEx: ["हे शरणदायिनी देवि तू, करती सब का त्राण है।"]
  },
  {
    id: "m_barvai",
    name: "बरवै (अर्द्धसम मात्रिक)",
    sub: "12 + 7 = 19 मात्रा • सम चरणांत में जगण (१ २ १)",
    def: "बरवै अर्द्धसम मात्रिक छंद है जिसके विषम चरणों (1 व 3) में 12-12 और सम चरणों (2 व 4) में 7-7 मात्राएँ होती हैं।",
    rule: "• विषम चरण (1, 3): 12 मात्राएँ; सम चरण (2, 4): 7 मात्राएँ।\n• सम चरणांत में प्रायः जगण (१ २ १) आता है।",
    workLabel: "मात्रा गणना उदाहरण (12 + 7)",
    workText: "वाम अंग सिव सोभित, सिवा उदार।\nसरद सुवारिद में जनु, तड़ित बिहार॥",
    moreEx: ["चंपक हरवा अँग मिलि, अधिक सुहाय।\nजानि परै सिय हियरे, जब कुम्हिलाय॥"]
  },
  {
    id: "m_kundaliya",
    name: "कुण्डलिया (विषम संयुक्त मात्रिक)",
    sub: "6 चरण • दोहा (13+11) + रोला (24×4)",
    def: "कुण्डलिया विषम मात्रिक छंद है जो दोहा और रोला के मेल से बनता है। इसमें 6 चरण होते हैं और दोहे का अंतिम चरण रोले का प्रथम चरण बनता है।",
    rule: "• आरंभ की 2 पंक्तियाँ दोहा (13+11), अंतिम 4 पंक्तियाँ रोला (24 मात्रा)।\n• जिस शब्द से शुरू हो, उसी से समाप्त हो।",
    workLabel: "संरचना उदाहरण (दोहा-रोला मेल)",
    workText: "लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥\nतहाँ बचावै अंग, झपटि कुत्ता कँह मारै।\nदुश्मन दावागीर, होयँ तिनहूँ को झारै॥\nकह गिरिधर कविराय, सुनो हो धूर के’ बाठी।\nसब हथियार न छाँड़ि, हाथ महँ लीजै लाठी॥",
    moreEx: ["लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥"]
  },
  {
    id: "m_chhappay",
    name: "छप्पय (विषम संयुक्त मात्रिक)",
    sub: "6 चरण • 4 रोला (24) + 2 उल्लाला (28 या 15+13)",
    def: "छप्पय विषम मात्रिक छंद है जो रोला और उल्लाला के संयोग से बनता है। कुण्डलिया से इसका मुख्य अंतर यह है कि इसमें रोला के बाद उल्लाला जुड़ता है।",
    rule: "• प्रथम 4 पंक्तियाँ रोला (24 मात्रा) की और अंतिम 2 पंक्तियाँ उल्लाला की।",
    workLabel: "संरचना उदाहरण (रोला + उल्लाला)",
    workText: "नीलाम्बर परिधान हरित पट पर सुन्दर है,\nसूर्य-चन्द्र युग मुकुट मेखला रत्नाकर है।\nनदियाँ प्रेम प्रवाह फूल तारे मण्डन हैं,\nबन्दीजन खगवृन्द शेषफन सिंहासन है।\nकरते अभिषेक पयोद हैं, बलिहारी इस वेष की।\nहे मातृभूमि! तू सत्य ही, सगुण मूर्ति सर्वेश की॥",
    moreEx: ["करते अभिषेक पयोद हैं, बलिहारी इस वेष की।\nहे मातृभूमि! तू सत्य ही, सगुण मूर्ति सर्वेश की॥"]
  }
  ,{
    id: "m_panchchamar",
    name: "पञ्चचामर छंद (सम मात्रिक / वर्णिक लय)",
    sub: "24 मात्रा • मापनी: १२१२ १२१२ १२१२ १२१२ (जगण-रगण-जगण-रगण-जगण-गुरु)",
    def: "पञ्चचामर अत्यंत ओजस्वी और गेय छंद है। इसके प्रत्येक चरण में 16 वर्ण (24 मात्राएँ) होते हैं और मापनी 'लघु-गुरु (१ २)' के एकांतर क्रम '१२१२ १२१२ १२१२ १२१२' पर चलती है।",
    rule: "• कुल मात्राएँ: 24 मात्रा प्रति चरण (16 वर्ण)।\n• मापनी: १२१२ १२१२ १२१२ १२१२ (8 बार लघु-गुरु का नियमित क्रम)।",
    workLabel: "मापनी व लय उदाहरण (१२१२ × 4)",
    workText: "प्रचण्ड दण्ड मण्डितं, सुशोभितं जगत्पतिम्।\n१ २ १ २  १ २ १ २  १ २ १ २  १ २ १ २ = 24 मात्रा",
    moreEx: ["नमो नमो महेश्वरं, परात्परं चिदम्बरम्।"]
  },
  {
    id: "m_padpadakulak",
    name: "पदपादाकुलक / पादाकुलक (सम मात्रिक)",
    sub: "प्रत्येक चरण में 16 मात्राएँ • मापनी: ४ + ४ + ४ + ४ चौकल",
    def: "पादाकुलक 16 मात्राओं का सम मात्रिक छंद है जिसमें चार-चार मात्राओं की चार चौकलों (4+4+4+4) की मधुर संगीतात्मक गति होती है।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ (4 + 4 + 4 + 4 चौकल यति)।\n• चौपाई से सूक्ष्म अंतर: इसमें चौकल-चौकल की स्पष्ट ताल-गति प्रमुख होती है।",
    workLabel: "मापनी उदाहरण (4 + 4 + 4 + 4)",
    workText: "जय जय भारत देश महाना।\nसत्य सनातन धर्म निधाना॥",
    moreEx: ["करुणा सागर रूप सुहाना।"]
  },
  {
    id: "m_vidhata",
    name: "विधाता छंद (सम मात्रिक)",
    sub: "प्रत्येक चरण में 20 मात्राएँ • 10 + 10 पर यति • अंत में दो गुरु (२ २)",
    def: "विधाता 20 मात्राओं का लयबद्ध सम मात्रिक छंद है जिसमें 10 और 10 मात्राओं पर यति होती है तथा चरण के अंत में दो गुरु (२ २) आते हैं।",
    rule: "• प्रत्येक चरण में 20 मात्राएँ (10 + 10 पर यति)।\n• चरणांत में दो गुरु (२ २) का विधान।",
    workLabel: "मात्रा व यति उदाहरण (10 + 10 = 20)",
    workText: "जग के पालनहार विधाता, करुणा सागर दीनदयाला।\n10 मात्रा + 10 मात्रा = 20 मात्रा (अंत में २ २)",
    moreEx: ["मन मंदिर में दीप जला दो, मिट जाए सब तिमिर कसाला।"]
  },
  {
    id: "m_tomar",
    name: "तोमर छंद (सम मात्रिक)",
    sub: "प्रत्येक चरण में 12 मात्राएँ • अंत में गुरु-लघु (२ १)",
    def: "तोमर 12 मात्राओं का लघु व ओजपूर्ण सम मात्रिक छंद है, जिसके प्रत्येक चरण में 12 मात्राएँ और अंत में गुरु-लघु (२ १) का विन्यास होता है।",
    rule: "• प्रत्येक चरण में 12 मात्राएँ।\n• चरणांत में गुरु-लघु (२ १) अनिवार्य।",
    workLabel: "मात्रा गणना उदाहरण (12 मात्रा)",
    workText: "तब चले बाण कराल।\nत(1)ब(1) च(1)ले(2) बा(2)ण(1) क(1)रा(2)ल(1) = 12 मात्रा (अंत में २ १)",
    moreEx: ["तब उठे बाण विशाल।"]
  },
  {
    id: "m_manav",
    name: "मानव / हीर छंद (सम मात्रिक)",
    sub: "मानव: 14 मात्रा (8+6 यति, अंत २१) • हीर: 23 मात्रा (6+6+6+5, अंत २११)",
    def: "मानव छंद के प्रत्येक चरण में 14 मात्राएँ (8+6 पर यति, अंत में गुरु-लघु २१) तथा हीर छंद के प्रत्येक चरण में 23 मात्राएँ (6+6+6+5 यति, अंत में भगण २११) होती हैं।",
    rule: "• मानव छंद: 14 मात्रा (8 + 6 यति, अंत में २ १)।\n• हीर छंद: 23 मात्रा (6 + 6 + 6 + 5 यति, अंत में २ १ १)।",
    workLabel: "मापनी उदाहरण",
    workText: "नेह दीप उर, ज्योति जगा।\nप्रेम भाव भर, गीत सुना॥",
    moreEx: ["सत्य पंथ पर, कदम बढ़ा।"]
  },
  {
    id: "m_chaupaiya",
    name: "चौपैया छंद (30 मात्रा • सम मात्रिक)",
    sub: "प्रत्येक चरण में 30 मात्राएँ • 10 + 8 + 12 पर यति • अंत में गुरु (२)",
    def: "चौपैया 30 मात्राओं का दीर्घ सम मात्रिक छंद है जिसमें 10, 8 और 12 मात्राओं पर यति होती है तथा चरण के अंत में गुरु (२) का विधान रहता है।",
    rule: "• प्रत्येक चरण में 30 मात्राएँ (10 + 8 + 12 पर यति)।\n• चरणांत में गुरु (२) होना आवश्यक है।",
    workLabel: "मापनी उदाहरण (10 + 8 + 12 = 30)",
    workText: "पावन भारत माँ, सदा सुहावन, उर में नव दीप जले।\nकरुणा के सागर, दया निधाना, मन के सब शोक हरे॥",
    moreEx: ["मंगल के दाता, सुखद विधाता, सबके दुख दूर करे।"]
  },
  {
    id: "m_ghazal_hazaj",
    name: "बह्र-ए-हज़ज मुसम्मन सालिम (उर्दू / हिंदी ग़ज़ल बहर)",
    sub: "मापनी: १२२२ १२२२ १२२२ १२२२ (मफ़ाईलुन × 4 = 28 मात्रा)",
    def: "ग़ज़ल की सर्वाधिक प्रचलित और मधुर बहरों में से एक 'बह्र-ए-हज़ज मुसम्मन सालिम' में चार बार 'मफ़ाईलुन (१२२२)' की आवृत्ति होती है।",
    rule: "• मापनी: १२२२  १२२२  १२२२  १२२२ (मफ़ाईलुन मफ़ाईलुन मफ़ाईलुन मफ़ाईलुन)।\n• कुल 16 वर्ण व 28 मात्राएँ प्रति मिसरा।",
    workLabel: "मापनी उदाहरण (१२२२ × 4)",
    workText: "तुम्हारी याद के दीपक जलाकर रात भर बैठे।\n१ २ २ २  १ २ २ २  १ २ २ २  १ २ २ २ = 28 मात्रा",
    moreEx: ["सितारों से तुम्हारी बात करने को तरसते हैं।"]
  },
  {
    id: "m_ghazal_ramal",
    name: "बह्र-ए-रमल मुसम्मन महज़ूफ़ (उर्दू / हिंदी ग़ज़ल बहर)",
    sub: "मापनी: २१२२ २१२२ २१२२ २१२ (फ़ाइलातुन × 3 + फ़ाइलुन = 26 मात्रा)",
    def: "ग़ज़ल की अत्यंत लोकप्रिय बहर 'रमल मुसम्मन महज़ूफ़' की मापनी '२१२२ २१२२ २१२२ २१२' होती है।",
    rule: "• मापनी: २१२२  २१२२  २१२२  २१२ (फ़ाइलातुन फ़ाइलातुन फ़ाइलातुन फ़ाइलुन)।\n• कुल 15 वर्ण व 26 मात्राएँ प्रति मिसरा।",
    workLabel: "मापनी उदाहरण (२१२२ × 3 + २१२)",
    workText: "ज़िंदगी की राह में हर मोड़ पर तुम साथ हो।\n२ १ २ २  २ १ २ २  २ १ २ २  २ १ २ = 26 मात्रा",
    moreEx: ["धूप हो या छाँव हो हर हाल में विश्वास हो।"]
  },
  {
    id: "m_ghazal_mutaqarib",
    name: "बह्र-ए-मुतक़ारिब मुसम्मन सालिम (उर्दू / हिंदी ग़ज़ल बहर)",
    sub: "मापनी: १२२ १२२ १२२ १२२ (फ़ऊलुन × 4 = 20 मात्रा)",
    def: "ओज व लयपूर्ण छोटी बहर 'मुतक़ारिब मुसम्मन सालिम' में चार बार 'फ़ऊलुन (१२२)' की आवृत्ति होती है।",
    rule: "• मापनी: १२२  १२२  १२२  १२२ (फ़ऊलुन फ़ऊलुन फ़ऊलुन फ़ऊलुन)।\n• कुल 12 वर्ण व 20 मात्राएँ प्रति मिसरा।",
    workLabel: "मापनी उदाहरण (१२२ × 4)",
    workText: "चलो दीप बनकर जलाएँ उजाला।\n१ २ २  १ २ २  १ २ २  १ २ २ = 20 मात्रा",
    moreEx: ["मिटेगा अँधेरा, खिलेगा सवेरा।"]
  }
  ,{
    id: "m_roopmala",
    maapniType: "maapni_mukt",
    name: "रूपमाला / मदन छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)",
    sub: "24 मात्रा • 14 + 10 पर यति • आदि व अंत में गुरु-लघु (२ १)",
    def: "रूपमाला (मदन) 24 मात्राओं का सम मात्रिक छंद है जिसमें 14 और 10 मात्राओं पर यति तथा चरण के प्रारंभ व अंत में गुरु-लघु (२ १) का विधान रहता है।",
    rule: "• प्रत्येक चरण में 24 मात्राएँ (14 + 10 पर यति)।\n• प्रारंभ व अंत में गुरु-लघु (२ १) का विधान।",
    workLabel: "मात्रा व यति उदाहरण (14 + 10 = 24)",
    workText: "देह दलदल में फँसे हैं, साधना के पाँव।\n14 मात्रा + 10 मात्रा = 24 मात्रा",
    moreEx: ["दूर काफ़ी दूर लगता, साँवरे का गाँव।"]
  },
  {
    id: "m_muktamani",
    maapniType: "maapni_mukt",
    name: "मुक्तामणि छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)",
    sub: "25 मात्रा • 13 + 12 पर यति • अंत में दो गुरु (२ २)",
    def: "मुक्तामणि 25 मात्राओं का सम मात्रिक छंद है जिसमें 13 और 12 मात्राओं पर यति (13 पर लघु-गुरु १२ और अंत में दो गुरु २२) होती है।",
    rule: "• प्रत्येक चरण में 25 मात्राएँ (13 + 12 पर यति)।\n• अंत में दो गुरु (२ २) अनिवार्य।",
    workLabel: "मात्रा व यति उदाहरण (13 + 12 = 25)",
    workText: "विनयशील संवाद में, भीतर बड़ा घमण्डी।\n13 मात्रा + 12 मात्रा = 25 मात्रा",
    moreEx: ["सत्य मार्ग पर चल रहा, बनकर वही अखंडी।"]
  },
  {
    id: "m_gaganangana",
    maapniType: "maapni_mukt",
    name: "गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)",
    sub: "25 मात्रा • 16 + 9 पर यति • अंत में रगण (२ १ २)",
    def: "गगनांगना 25 मात्राओं का सम मात्रिक छंद है जिसमें 16 और 9 मात्राओं पर यति तथा चरणांत में रगण (२ १ २) होता है।",
    rule: "• प्रत्येक चरण में 25 मात्राएँ (16 + 9 पर यति)।\n• चरणांत में गुरु-लघु-गुरु (२ १ २) का विन्यास।",
    workLabel: "मात्रा व यति उदाहरण (16 + 9 = 25)",
    workText: "कब आओगी फिर आँगन की, तुलसी बूझती।\n16 मात्रा + 9 मात्रा = 25 मात्रा",
    moreEx: ["किस-किस को कैसे समझाऊँ, युक्ति न सूझती।"]
  },
  {
    id: "m_tatank",
    maapniType: "maapni_mukt",
    name: "ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)",
    sub: "30 मात्रा • 16 + 14 पर यति • अंत में तीन गुरु (२ २ २)",
    def: "ताटंक 30 मात्राओं का ओजपूर्ण सम मात्रिक छंद है जिसमें 16 और 14 मात्राओं पर यति और अंत में तीन गुरु (२ २ २) आते हैं।",
    rule: "• प्रत्येक चरण में 30 मात्राएँ (16 + 14 पर यति)।\n• चरणांत में तीन गुरु (२ २ २) अनिवार्य।",
    workLabel: "मात्रा व यति उदाहरण (16 + 14 = 30)",
    workText: "तिनके-तिनके बीन-बीन जब, पर्ण कुटी बन पायेगी।\n16 मात्रा + 14 मात्रा = 30 मात्रा (अंत में २२२)",
    moreEx: ["तो छल से कोई सूर्पणखा, आग लगाने आयेगी।"]
  },
  {
    id: "m_kukubh_lavani",
    maapniType: "maapni_mukt",
    name: "कुकुभ एवं लावणी छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)",
    sub: "30 मात्रा • 16 + 14 पर यति • कुकुभ अंत में २२, लावणी अंत स्वैच्छिक",
    def: "30 मात्राओं (16 + 14 यति) के चरणांत में यदि दो गुरु (२ २) हों तो 'कुकुभ छंद' और अंत की मात्रा स्वैच्छिक हो तो लोकप्रसिद्ध 'लावणी छंद' बनता है।",
    rule: "• प्रत्येक चरण में 30 मात्राएँ (16 + 14 पर यति)।\n• कुकुभ: चरणांत में दो गुरु (२ २); लावणी: चरणांत स्वैच्छिक।",
    workLabel: "मात्रा व यति उदाहरण (16 + 14 = 30)",
    workText: "भारत माता के चरणों में, जीवन सुमन चढ़ाएँ हम।\n16 मात्रा + 14 मात्रा = 30 मात्रा",
    moreEx: ["जन-जन के मन में नवचेतन, का नवदीप जलाएँ हम।"]
  },
  {
    id: "m_veer_aalha",
    maapniType: "maapni_mukt",
    name: "वीर / आल्हा छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा)",
    sub: "31 मात्रा • 16 + 15 पर यति • अंत में गुरु-लघु (२ १)",
    def: "वीर या आल्हा 31 मात्राओं का अत्यधिक ओजस्वी और वीररस प्रधान सम मात्रिक छंद है जिसमें 16 और 15 मात्राओं पर यति तथा अंत में गुरु-लघु (२ १) होता है।",
    rule: "• प्रत्येक चरण में 31 मात्राएँ (16 + 15 पर यति)।\n• चरणांत में गुरु-लघु (२ १) अनिवार्य।",
    workLabel: "मात्रा व यति उदाहरण (16 + 15 = 31)",
    workText: "सुमिरि भवानी जगदंबा को, श्री शारद के चरन मनाय।\n16 मात्रा + 15 मात्रा = 31 मात्रा",
    moreEx: ["आदि शारदा तुमको ध्यावौं, माता कंठ विराजौ आय।"]
  },
  {
    id: "m_dohi",
    maapniType: "maapni_mukt",
    name: "दोही छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 15 + 11)",
    sub: "विषम चरण 15 + सम चरण 11 = 26 मात्रा",
    def: "दोही दोहे का एक विशिष्ट प्रकार है जिसके विषम चरणों (1 व 3) में 15-15 और सम चरणों (2 व 4) में 11-11 मात्राएँ होती हैं।",
    rule: "• विषम चरण: 15 मात्रा; सम चरण: 11 मात्रा (कुल 26 मात्रा)।\n• सम चरणांत में गुरु-लघु (२ १) और तुक।",
    workLabel: "मात्रा उदाहरण (15 + 11 = 26)",
    workText: "प्रिय पतिया लिख-लिख थक चुकी, मिला न उत्तर कोय।\n15 मात्रा + 11 मात्रा = 26 मात्रा",
    moreEx: ["सखि! सोचो अब मैं क्या करूँ, सूझे राह न कोय।"]
  },
  {
    id: "m_shrigitika",
    maapniType: "maapni_yukt",
    name: "श्रीगीतिका छंद (मापनी-युक्त मात्रिक • 28 मात्रा)",
    sub: "मापनी: २२१२ २२१२ २२१२ २२१२ (28 मात्रा • 16+12 यति)",
    def: "श्रीगीतिका 28 मात्राओं का मापनी-युक्त छंद है जिसमें '२२१२' की चार नियमित आवृत्तियाँ होती हैं।",
    rule: "• मापनी: २२१२  २२१२  २२१२  २२१२ = 28 मात्रा (16 + 12 यति)।\n• हरिगीतिका (११२१२ × 4) और श्रीगीतिका (२२१२ × 4) के मेल से मिश्रितगीतिका बनती है।",
    workLabel: "मापनी उदाहरण (२२१२ × 4)",
    workText: "संसार के कल्याण का नवदीप नित जलता रहे।\n२ २ १ २  २ २ १ २  २ २ १ २  २ २ १ २ = 28 मात्रा",
    moreEx: ["आनंद का पीयूष ही हर प्राण में ढलता रहे।"]
  },
  {
    id: "m_paddhari",
    maapniType: "maapni_yukt",
    name: "पद्धरि छंद (मापनी-युक्त मात्रिक • 16 मात्रा)",
    sub: "मापनी: ४ + ४ + ४ + ४ चौकल (अंत में गुरु-लघु २१ या जगण १२१)",
    def: "पद्धरि 16 मात्राओं का मापनी-युक्त छंद है जिसमें चार-चार मात्राओं की चार चौकलों की नियमित चाल और चरणांत में गुरु-लघु (२ १) या जगण (१ २ १) होता है।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ (4 + 4 + 4 + 4 चौकल)।\n• चरणांत में गुरु-लघु (२ १) या जगण (१ २ १) की मधुर लय।",
    workLabel: "मापनी उदाहरण (4+4+4+4 = 16)",
    workText: "कर अपने भावों को विशाल,\nजो देखे वो होए निहाल।\n4 + 4 + 4 + 4 = 16 मात्रा",
    moreEx: ["कर अपने भावों को विशाल, जो देखे वो होए निहाल।"]
  }
  ,{
    id: "m_vijat",
    maapniType: "maapni_yukt",
    maapniPattern: "12221222",
    maapniLabel: "१२२२  १२२२ (दो यमातागा • 14 मात्रा)",
    name: "विजात छंद (मापनी-युक्त मात्रिक • 14 मात्रा)",
    sub: "मापनी: १२२२ १२२२ • 1 व 8 लघु, अंत में २२२",
    def: "विजात छंद के प्रत्येक चरण में 14 मात्राएँ होती हैं। इसकी मौलिक मापनी दो यमातागा (१२२२ १२२२) होती है; 1 व 8वीं मात्रा लघु और अंत में २२२ रहता है।",
    rule: "• मापनी: १२२२  १२२२ (कुल 14 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-हज़ज मुरब्बा सालिम।",
    workLabel: "मापनी उदाहरण (१२२२ × 2)",
    workText: "क़लम वह ही अमर होगी,\nकहन जिसकी प्रखर होगी।",
    moreEx: ["तुम्हारे नाम की माला, तुम्हारे नाम की हाला।"]
  },
  {
    id: "m_sindhu",
    maapniType: "maapni_yukt",
    maapniPattern: "122212221222",
    maapniLabel: "१२२२  १२२२  १२२२ (तीन यमातागा • 21 मात्रा)",
    name: "सिन्धु छंद (मापनी-युक्त मात्रिक • 21 मात्रा)",
    sub: "मापनी: १२२२ १२२२ १२२२ • 1, 8 व 15 लघु",
    def: "सिन्धु छंद के प्रत्येक चरण में 21 मात्राएँ होती हैं। इसमें तीन बार '१२२२' (तीन यमातागा / मुफ़ाईलुन × 3) की आवृत्ति होती है।",
    rule: "• मापनी: १२२२  १२२२  १२२२ (कुल 21 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-हज़ज मुसद्दस सालिम।",
    workLabel: "मापनी उदाहरण (१२२२ × 3)",
    workText: "पुरानी जब कहानी याद आती है,\nकिसी की याद आकर दिल दुखाती है।",
    moreEx: ["लखौ त्रय लोक महिमा सिन्धु की भारी।"]
  },
  {
    id: "m_dwividhata",
    maapniType: "maapni_yukt",
    maapniPattern: "12221222122212221222122212221222",
    maapniLabel: "१२२२ × 8 (आठ यमातागा • 56 मात्रा)",
    name: "द्विविधाता छंद (मापनी-युक्त दीर्घ मात्रिक • 56 मात्रा)",
    sub: "मापनी: १२२२ × 8 (आठ यमातागा)",
    def: "आठ बार '१२२२' (आठ यमातागा) की आवृत्ति से दीर्घ व भव्य द्विविधाता छंद बनता है।",
    rule: "• मापनी: १२२२ की 8 आवृत्तियाँ (कुल 56 मात्राएँ)।",
    workLabel: "मापनी उदाहरण",
    workText: "न जाने क्यों निठुर-सा रुष्ट रहता हूँ बहारों से, बहारें हैं बड़ी सहमी बिचारी तुम नहीं हो प्रिय!",
    moreEx: ["धुआँ है राख है केवल, न गंधाक्षत न रोली है।"]
  },
  {
    id: "m_manoram",
    maapniType: "maapni_yukt",
    maapniPattern: "21222122",
    maapniLabel: "२१२२  २१२२ (दो राजभागा • 14 मात्रा)",
    name: "मनोरम छंद (मापनी-युक्त मात्रिक • 14 मात्रा)",
    sub: "मापनी: २१२२ २१२२ • 3 व 10वीं मात्रा लघु",
    def: "मनोरम छंद के प्रत्येक चरण में 14 मात्राएँ तथा दो राजभागा (२१२२ २१२२) की मापनी होती है।",
    rule: "• मापनी: २१२२  २१२२ (14 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रमल मुरब्बा सालिम।",
    workLabel: "मापनी उदाहरण (२१२२ × 2)",
    workText: "मैं चलो सपने सजा दूँ,\nतुम कहो तो गीत गा दूँ।",
    moreEx: ["उलझनें पूजालयों में, शांति है शौचालयों में।"]
  },
  {
    id: "m_sardd_manoram",
    maapniType: "maapni_yukt",
    maapniPattern: "212221222122",
    maapniLabel: "२१२२  २१२२  २१२२ (तीन राजभागा • 21 मात्रा)",
    name: "सार्द्ध मनोरम / लौकिक छंद (मापनी-युक्त • 21 मात्रा)",
    sub: "मापनी: २१२२ २१२२ २१२२ (तीन राजभागा)",
    def: "तीन बार '२१२२' (तीन राजभागा / फ़ाइलातुन × 3) की आवृत्ति से सार्द्ध मनोरम या लौकिक छंद बनता है।",
    rule: "• मापनी: २१२२  २१२२  २१२२ (21 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रमल मुसद्दस सालिम।",
    workLabel: "मापनी उदाहरण (२१२२ × 3)",
    workText: "दर्द से रिश्ता हुआ अपना पुराना,\nक्या बिगाड़ेगा हमारा ये ज़माना।",
    moreEx: ["ये’ अँधेरे ढूँढ ही लेते हैं मुझ को।"]
  },
  {
    id: "m_dwimanoram",
    maapniType: "maapni_yukt",
    maapniPattern: "2122212221222122",
    maapniLabel: "२१२२  २१२२  २१२२  २१२२ (चार राजभागा • 28 मात्रा)",
    name: "द्विमनोरम / माधव मालती छंद (मापनी-युक्त • 28 मात्रा)",
    sub: "मापनी: २१२२ × 4 (28 मात्राएँ)",
    def: "चार बार '२१२२' (चार राजभागा / फ़ाइलातुन × 4) की आवृत्ति से द्विमनोरम (माधव मालती) छंद बनता है।",
    rule: "• मापनी: २१२२  २१२२  २१२२  २१२२ (28 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रमल मुसम्मन सालिम।",
    workLabel: "मापनी उदाहरण (२१२२ × 4)",
    workText: "दान लेना तुम कभी मत दान देना तुम हमेशा,\nमान लेना तुम कभी मत मान देना तुम हमेशा।",
    moreEx: ["कल अचानक नींद जो टूटी तो’ मैं क्या देखता हूँ।"]
  },
  {
    id: "m_madhumalati",
    maapniType: "maapni_yukt",
    maapniPattern: "22122212",
    maapniLabel: "२२१२  २२१२ (दो ताराजगा • 14 मात्रा)",
    name: "मधुमालती छंद (मापनी-युक्त • 14 मात्रा)",
    sub: "मापनी: २२१२ २२१२ (दो ताराजगा)",
    def: "दो बार '२२१२' (ताराजगा × 2 / मुस्तफ़इलुन × 2) की आवृत्ति से मधुमालती छंद (14 मात्रा) बनता है।",
    rule: "• मापनी: २२१२  २२१२ (14 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रजज़ मुरब्बा सालिम।",
    workLabel: "मापनी उदाहरण",
    workText: "माँ-बाप की सेवा करो,\nइस फ़र्ज़ से तुम मत डरो।",
    moreEx: ["ये’ नस्ले-नौ है साहिबो।"]
  },
  {
    id: "m_sardd_madhumalati",
    maapniType: "maapni_yukt",
    maapniPattern: "221222122212",
    maapniLabel: "२२१२  २२१२  २२१२ (तीन ताराजगा • 21 मात्रा)",
    name: "सार्द्ध मधुमालती छंद (मापनी-युक्त • 21 मात्रा)",
    sub: "मापनी: २२१२ × 3 (21 मात्राएँ)",
    def: "तीन बार '२२१२' (तीन ताराजगा / मुस्तफ़इलुन × 3) से सार्द्ध मधुमालती छंद बनता है।",
    rule: "• मापनी: २२१२  २२१२  २२१२ (21 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रजज़ मुसद्दस सालिम।",
    workLabel: "मापनी उदाहरण",
    workText: "भगवान के घर न्याय में क्यों देर है,\nजन्मांतरण का न्याय भी अंधेर है।",
    moreEx: ["मैं वह नदी हूँ थम गया जिस का सफ़र।"]
  },
  {
    id: "m_vachik_vimoha",
    maapniType: "maapni_yukt",
    maapniPattern: "212212",
    maapniLabel: "२१२  २१२ (दो राजभा • 10 मात्रा)",
    name: "वाचिक विमोहा छंद (मापनी-युक्त वाचिक • 10 मात्रा)",
    sub: "मापनी: २१२ २१२ (दो राजभा)",
    def: "दो राजभा (२१२ २१२) की आवृत्ति से वाचिक विमोहा छंद बनता है।",
    rule: "• मापनी: २१२  २१२ (उर्दू: बह्र-ए-मुतदारिक मुरब्बा सालिम)।",
    workLabel: "उदाहरण",
    workText: "पीर सहती नदी,\nमस्त बहती नदी।",
    moreEx: []
  },
  {
    id: "m_vachik_mahalakshmi",
    maapniType: "maapni_yukt",
    maapniPattern: "212212212",
    maapniLabel: "२१२  २१२  २१२ (तीन राजभा • 15 मात्रा)",
    name: "वाचिक महालक्ष्मी छंद (मापनी-युक्त वाचिक • 15 मात्रा)",
    sub: "मापनी: २१२ २१२ २१२ (तीन राजभा)",
    def: "तीन राजभा (२१२ × 3) की आवृत्ति से वाचिक महालक्ष्मी छंद बनता है।",
    rule: "• मापनी: २१२  २१२  २१२ (उर्दू: बह्र-ए-मुतदारिक मुसद्दस सालिम)।",
    workLabel: "उदाहरण",
    workText: "ज़िंदगी की न टूटे लड़ी,\nप्यार कर ले घड़ी दो घड़ी।",
    moreEx: []
  },
  {
    id: "m_vachik_sragvini",
    maapniType: "maapni_yukt",
    maapniPattern: "212212212212",
    maapniLabel: "२१२  २१२  २१२  २१२ (चार राजभा • 20 मात्रा)",
    name: "वाचिक स्रग्विणी छंद (मापनी-युक्त वाचिक • 20 मात्रा)",
    sub: "मापनी: २१२ × 4 (चार राजभा)",
    def: "वर्णवृत्त स्रग्विणी में जब गुरु (2) के स्थान पर दो लघु (11) की वाचिक छूट ली जाती है तो वाचिक स्रग्विणी (२१२ × 4) बनता है।",
    rule: "• मापनी: २१२  २१२  २१२  २१२ (उर्दू: बह्र-ए-मुतदारिक मुसम्मन सालिम)।",
    workLabel: "उदाहरण",
    workText: "बात फिर से वही क्यों सुनाने लगे,\nभूलने में जिसे थे ज़माने लगे।",
    moreEx: []
  },
  {
    id: "m_vachik_gangodak",
    maapniType: "maapni_yukt",
    maapniPattern: "212212212212212212212212",
    maapniLabel: "२१२ × 8 (आठ राजभा • 40 मात्रा)",
    name: "वाचिक गंगोदक छंद (मापनी-युक्त वाचिक • 40 मात्रा)",
    sub: "मापनी: २१२ × 8 (आठ राजभा)",
    def: "आठ राजभा (२१२ × 8) की आवृत्ति से वाचिक गंगोदक छंद बनता है।",
    rule: "• मापनी: २१२ की 8 आवृत्तियाँ (40 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "तुमने’ मंदिर रचा तुमने’ मस्जिद रची, खींच दी बीच में एक दीवार भी।",
    moreEx: []
  },
  {
    id: "m_vachik_somraji",
    maapniType: "maapni_yukt",
    maapniPattern: "122122",
    maapniLabel: "१२२  १२२ (दो यमाता • 10 मात्रा)",
    name: "वाचिक सोमराजी छंद (मापनी-युक्त वाचिक • 10 मात्रा)",
    sub: "मापनी: १२२ १२२ (दो यमाता)",
    def: "दो यमाता (१२२ १२२) की आवृत्ति से वाचिक सोमराजी छंद बनता है।",
    rule: "• मापनी: १२२  १२२ (उर्दू: बह्र-ए-मुतक़ारिब मुरब्बा सालिम)।",
    workLabel: "उदाहरण",
    workText: "लगे खूब मेले,\nमगर हम अकेले।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_somraji",
    maapniType: "maapni_yukt",
    maapniPattern: "122122122",
    maapniLabel: "१२२  १२२  १२२ (तीन यमाता • 15 मात्रा)",
    name: "वाचिक सार्द्ध सोमराजी छंद (मापनी-युक्त वाचिक • 15 मात्रा)",
    sub: "मापनी: १२२ × 3 (तीन यमाता)",
    def: "तीन यमाता (१२२ × 3) की आवृत्ति से वाचिक सार्द्ध सोमराजी छंद बनता है।",
    rule: "• मापनी: १२२  १२२  १२२ (उर्दू: बह्र-ए-मुतक़ारिब मुसद्दस सालिम)।",
    workLabel: "उदाहरण",
    workText: "सँभलकर सदा वह चला है,\nवही फिर गया क्यों छला है।",
    moreEx: []
  },
  {
    id: "m_vachik_bhujangprayat",
    maapniType: "maapni_yukt",
    maapniPattern: "122122122122",
    maapniLabel: "१२२  १२२  १२२  १२२ (चार यमाता • 20 मात्रा)",
    name: "वाचिक भुजंगप्रयात छंद (मापनी-युक्त वाचिक • 20 मात्रा)",
    sub: "मापनी: १२२ × 4 (चार यमाता)",
    def: "चार यमाता (१२२ × 4) की वाचिक आवृत्ति से वाचिक भुजंगप्रयात छंद बनता है।",
    rule: "• मापनी: १२२  १२२  १२२  १२२ (उर्दू: बह्र-ए-मुतक़ारिब मुसम्मन सालिम)।",
    workLabel: "उदाहरण",
    workText: "ये' दरवाज़ा’ खोलें तो' खुलता नहीं है,\nइसे तोड़ने का जतन कर रहा हूँ।",
    moreEx: []
  },
  {
    id: "m_vachik_mahabhujangprayat",
    maapniType: "maapni_yukt",
    maapniPattern: "122122122122122122122122",
    maapniLabel: "१२२ × 8 (आठ यमाता • 40 मात्रा)",
    name: "वाचिक महाभुजंगप्रयात छंद (मापनी-युक्त वाचिक • 40 मात्रा)",
    sub: "मापनी: १२२ × 8 (आठ यमाता)",
    def: "आठ यमाता (१२२ × 8) की आवृत्ति से वाचिक महाभुजंगप्रयात छंद बनता है।",
    rule: "• मापनी: १२२ की 8 आवृत्तियाँ (40 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "दया के सहारे तुम्हारे खड़े हैं, तुम्हीं तो सुनोगी हमारी कहानी।",
    moreEx: []
  },
  {
    id: "m_vachik_sanyut",
    maapniType: "maapni_yukt",
    maapniPattern: "1121211212",
    maapniLabel: "११२१२  ११२१२ (दो सलगालगा • 14 मात्रा)",
    name: "वाचिक संयुत / संयुक्ता छंद (मापनी-युक्त वाचिक • 14 मात्रा)",
    sub: "मापनी: ११२१२ × 2 (दो सलगालगा)",
    def: "दो सलगालगा (११२१२ ११२१२) की आवृत्ति से वाचिक संयुत छंद बनता है।",
    rule: "• मापनी: ११२१२  ११२१२ (14 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "मत व्यर्थ में घुटते रहो,\nमन की कहो, खुलकर कहो।",
    moreEx: []
  },
  {
    id: "m_vachik_manhans",
    maapniType: "maapni_yukt",
    maapniPattern: "112121121211212",
    maapniLabel: "११२१२  ११२१२  ११२१२ (तीन सलगालगा • 21 मात्रा)",
    name: "वाचिक मनहंस छंद (मापनी-युक्त वाचिक • 21 मात्रा)",
    sub: "मापनी: ११२१२ × 3 (तीन सलगालगा)",
    def: "तीन सलगालगा (११२१२ × 3) की आवृत्ति से वाचिक मनहंस छंद बनता है।",
    rule: "• मापनी: ११२१२  ११२१२  ११२१२ (21 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "चितचोर मोहन की कला सब ओर है,\nवह चोर है जिसने कहा वह चोर है।",
    moreEx: []
  },
  {
    id: "m_vachik_munishekhar",
    maapniType: "maapni_yukt",
    maapniPattern: "11212112121121211212",
    maapniLabel: "११२१२ × 4 (चार सलगालगा • 28 मात्रा)",
    name: "वाचिक मुनिशेखर छंद (मापनी-युक्त • बह्र-ए-कामिल समतुल्य)",
    sub: "मापनी: ११२१२ × 4 (28 मात्राएँ)",
    def: "चार सलगालगा (११२१२ × 4 / मुतफ़ाइलुन × 4) की आवृत्ति से वाचिक मुनिशेखर छंद बनता है।",
    rule: "• मापनी: ११२१२  ११२१२  ११२१२  ११२१२ (28 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "जब नव्यता तज सभ्यता भरने लगी अँगड़ाइयाँ,\nतम ओढ़नी कर ओट तब हिलने लगीं परछाइयाँ।",
    moreEx: []
  },
  {
    id: "m_vachik_jajabhga",
    maapniType: "maapni_yukt",
    maapniPattern: "1211212112",
    maapniLabel: "१२११२  १२११२ (दो जभानलगा • 14 मात्रा)",
    name: "वाचिक जजभगा छंद (मापनी-युक्त वाचिक • 14 मात्रा)",
    sub: "मापनी: १२११२ × 2",
    def: "दो जभानलगा (१२११२ × 2) की आवृत्ति से वाचिक जजभगा छंद बनता है।",
    rule: "• मापनी: १२११२  १२११२ (14 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "यही इस देश का सपना,\nअमर गणतन्त्र हो अपना।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_jajabhga",
    maapniType: "maapni_yukt",
    maapniPattern: "121121211212112",
    maapniLabel: "१२११२ × 3 (तीन जभानलगा • 21 मात्रा)",
    name: "वाचिक सार्द्ध जजभगा छंद (मापनी-युक्त वाचिक • 21 मात्रा)",
    sub: "मापनी: १२११२ × 3",
    def: "तीन जभानलगा (१२११२ × 3) की आवृत्ति से वाचिक सार्द्ध जजभगा बनता है।",
    rule: "• मापनी: १२११२  १२११२  १२११२ (21 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "तुम्हें अपना बनाकर क्या मिला हमको,\nसदा सिसके लगाकर कंठ से गम को।",
    moreEx: []
  },
  {
    id: "m_vachik_dwijajabhga",
    maapniType: "maapni_yukt",
    maapniPattern: "12112121121211212112",
    maapniLabel: "१२११२ × 4 (चार जभानलगा • 28 मात्रा)",
    name: "वाचिक द्विजजभगा छंद (मापनी-युक्त • बह्र-ए-वाफ़िर समतुल्य)",
    sub: "मापनी: १२११२ × 4 (28 मात्राएँ)",
    def: "चार जभानलगा (१२११२ × 4) की आवृत्ति से वाचिक द्विजजभगा छंद बनता है।",
    rule: "• मापनी: १२११२ की 4 आवृत्तियाँ (उर्दू: बह्र-ए-वाफ़िर)।",
    workLabel: "उदाहरण",
    workText: "यहाँ हर द्वार पर दिखता लगा अभिमान का पहरा,\nचलो उस गाँव को जिसमें खुला हर द्वार का टटरा।",
    moreEx: []
  },
  {
    id: "m_vachik_jatarga",
    maapniType: "maapni_yukt",
    maapniPattern: "1212212122",
    maapniLabel: "१२१२२  १२१२२ (दो जभानगागा • 16 मात्रा)",
    name: "वाचिक जतरगा छंद (मापनी-युक्त वाचिक • 16 मात्रा)",
    sub: "मापनी: १२१२२ × 2",
    def: "दो जभानगागा (१२१२२ × 2) की आवृत्ति से वाचिक जतरगा छंद बनता है।",
    rule: "• मापनी: १२१२२  १२१२२ (16 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "दया करो हे दयालु भगवन,\nशरण में’ आए हैं’ हम तुम्हारी।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_jatarga",
    maapniType: "maapni_yukt",
    maapniPattern: "121221212212122",
    maapniLabel: "१२१२२ × 3 (तीन जभानगागा • 24 मात्रा)",
    name: "वाचिक सार्द्धजतरगा छंद (मापनी-युक्त वाचिक • 24 मात्रा)",
    sub: "मापनी: १२१२२ × 3",
    def: "तीन जभानगागा (१२१२२ × 3) की आवृत्ति से वाचिक सार्द्धजतरगा छंद बनता है।",
    rule: "• मापनी: १२१२२  १२१२२  १२१२२ (24 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "समीप आकर रहे सदा हैं वही तो’ छलते,\nबने हितैषी जो’ आसतीनों में’ नाग पलते।",
    moreEx: []
  },
  {
    id: "m_vachik_dwijatarga",
    maapniType: "maapni_yukt",
    maapniPattern: "12122121221212212122",
    maapniLabel: "१२१२२ × 4 (चार जभानगागा • 32 मात्रा)",
    name: "वाचिक द्विजतरगा छंद (मापनी-युक्त वाचिक • 32 मात्रा)",
    sub: "मापनी: १२१२२ × 4",
    def: "चार जभानगागा (१२१२२ × 4) की आवृत्ति से वाचिक द्विजतरगा छंद बनता है।",
    rule: "• मापनी: १२१२२ की 4 आवृत्तियाँ (32 मात्राएँ)।",
    workLabel: "उदाहरण (राहुल द्विवेदी 'स्मित')",
    workText: "समय की' भट्ठी में' तप बनी जो, हमारे’ गीतों की’ सर्जना है।\nसुरों में' शब्दों में' जो घुली है व्यथित मनुजता की' वेदना है।",
    moreEx: []
  },
  {
    id: "m_vachik_manavak",
    maapniType: "maapni_yukt",
    maapniPattern: "21122112",
    maapniLabel: "२११२  २११२ (दो भानसगा • 12 मात्रा)",
    name: "वाचिक माणवक छंद (मापनी-युक्त वाचिक • 12 मात्रा)",
    sub: "मापनी: २११२ × 2",
    def: "दो भानसगा (२११२ × 2) की आवृत्ति से वाचिक माणवक छंद बनता है।",
    rule: "• मापनी: २११२  २११२ (12 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "कष्ट सखे व्यर्थ सहो,\nव्यस्त रहो मस्त रहो।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_manavak",
    maapniType: "maapni_yukt",
    maapniPattern: "211221122112",
    maapniLabel: "२११२ × 3 (तीन भानसगा • 18 मात्रा)",
    name: "वाचिक सार्द्धमाणवक छंद (मापनी-युक्त वाचिक • 18 मात्रा)",
    sub: "मापनी: २११२ × 3",
    def: "तीन भानसगा (२११२ × 3) से वाचिक सार्द्धमाणवक छंद बनता है।",
    rule: "• मापनी: २११२  २११२  २११२ (18 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "मीत ठहर ठाँव उसी प्रीति जहाँ,\nप्रीति रहित स्वर्ग मिले जा न वहाँ।",
    moreEx: []
  },
  {
    id: "m_saras",
    maapniType: "maapni_yukt",
    maapniPattern: "2112211221122112",
    maapniLabel: "२११२ × 4 (चार भानसगा • 24 मात्रा • 12+12 यति)",
    name: "सारस छंद (मापनी-युक्त मात्रिक • 24 मात्रा)",
    sub: "मापनी: २११२ × 4 • 12+12 यति",
    def: "सारस छंद में 24 मात्राएँ (12, 12 पर यति) तथा चार भानसगा (२११२ × 4) की नियमित लय होती है।",
    rule: "• मापनी: २११२  २११२  २११२  २११२ (24 मात्राएँ, 12+12 यति)।",
    workLabel: "उदाहरण",
    workText: "काव्य रचें मीत सरस शिल्प सधा भाव भरा,\nधार लिये बात कहें मर्म भरा व्यंग्य खरा।",
    moreEx: ["भानु कला राशि कला, गादि भला सारस है।"]
  },
  {
    id: "m_vachik_pramanika",
    maapniType: "maapni_yukt",
    maapniPattern: "12121212",
    maapniLabel: "१२१२  १२१२ (दो जभानगा • 12 मात्रा)",
    name: "वाचिक प्रमाणिका छंद (मापनी-युक्त वाचिक • 12 मात्रा)",
    sub: "मापनी: १२१२ × 2",
    def: "दो जभानगा (१२१२ × 2) की आवृत्ति से वाचिक प्रमाणिका छंद बनता है।",
    rule: "• मापनी: १२१२  १२१२ (12 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "चलो खुशी उधार लें,\nनसीब यूँ सँवार लें।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_pramanika",
    maapniType: "maapni_yukt",
    maapniPattern: "121212121212",
    maapniLabel: "१२१२ × 3 (तीन जभानगा • 18 मात्रा)",
    name: "वाचिक सार्द्धप्रमाणिका छंद (मापनी-युक्त वाचिक • 18 मात्रा)",
    sub: "मापनी: १२१२ × 3",
    def: "तीन जभानगा (१२१२ × 3) की आवृत्ति से वाचिक सार्द्धप्रमाणिका बनता है।",
    rule: "• मापनी: १२१२  १२१२  १२१२ (18 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "गले लगा लिया स-प्रेम जो मिला,\nगया न जाने’ कौन तोड़ सिलसिला।",
    moreEx: []
  },
  {
    id: "m_vachik_mallika",
    maapniType: "maapni_yukt",
    maapniPattern: "21212121",
    maapniLabel: "२१२१  २१२१ (दो राजभाल • 12 मात्रा)",
    name: "वाचिक मल्लिका छंद (मापनी-युक्त वाचिक • 12 मात्रा)",
    sub: "मापनी: २१२१ × 2",
    def: "दो राजभाल (२१२१ × 2) की आवृत्ति से वाचिक मल्लिका छंद बनता है।",
    rule: "• मापनी: २१२१  २१२१ (12 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "दंभ राग द्वेष त्याग,\nमीत छेड़ प्रेम राग।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_mallika",
    maapniType: "maapni_yukt",
    maapniPattern: "212121212121",
    maapniLabel: "२१२१ × 3 (तीन राजभाल • 18 मात्रा)",
    name: "वाचिक सार्द्धमल्लिका छंद (मापनी-युक्त वाचिक • 18 मात्रा)",
    sub: "मापनी: २१२१ × 3",
    def: "तीन राजभाल (२१२१ × 3) से वाचिक सार्द्धमल्लिका छंद बनता है।",
    rule: "• मापनी: २१२१  २१२१  २१२१ (18 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "मल्लिका के’ बाद जोड़ गालगाल,\nमापनी से’ गीतिका बने रसाल।",
    moreEx: []
  },
  {
    id: "m_vachik_chanchala",
    maapniType: "maapni_yukt",
    maapniPattern: "2121212121212121",
    maapniLabel: "२१२१ × 4 (चार राजभाल • 24 मात्रा)",
    name: "वाचिक चंचला छंद (मापनी-युक्त वाचिक • 24 मात्रा)",
    sub: "मापनी: २१२१ × 4",
    def: "चार राजभाल (२१२१ × 4) की आवृत्ति से वाचिक चंचला छंद बनता है।",
    rule: "• मापनी: २१२१  २१२१  २१२१  २१२१ (24 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "क्यों दवा नशा बनी, यही बना बड़ा सवाल,\nघर कुटुम्ब छोड़ लोग, फेसबुक रहे सँभाल।",
    moreEx: []
  },
  {
    id: "m_hakali",
    maapniType: "maapni_mukt",
    name: "हाकलि छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)",
    sub: "14 मात्रा • तीन चौकल + एक द्विकल (4+4+4+2)",
    def: "हाकलि सम मात्रिक छंद है जिसके प्रत्येक चरण में 14 मात्राएँ (तीन चौकल के बाद एक द्विकल) होती हैं।",
    rule: "• प्रत्येक चरण में 14 मात्राएँ (4 + 4 + 4 + 2)।",
    workLabel: "मात्रा विधान",
    workText: "तीन चौकल (4+4+4) + द्विकल (2) = 14 मात्रा।",
    moreEx: []
  },
  {
    id: "m_shringar",
    maapniType: "maapni_mukt",
    name: "श्रृंगार छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)",
    sub: "16 मात्रा • आदि में 3+2 और अंत में 2+3",
    def: "श्रृंगार 16 मात्राओं का सम मात्रिक छंद है जिसके आदि में त्रिकल-द्विकल (3+2) और अंत में द्विकल-त्रिकल (2+3) आते हैं।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ; आदि में 3+2 व अंत में 2+3।",
    workLabel: "उदाहरण",
    workText: "भागना लिख मनुजा के भाग्य,\nभागना क्या होता वैराग्य।",
    moreEx: []
  },
  {
    id: "m_shakti",
    maapniType: "maapni_mukt",
    name: "शक्ति छंद (सम मात्रिक • 18 मात्रा)",
    sub: "18 मात्रा • 1, 6, 11, 16 लघु • अंत में 12",
    def: "शक्ति छंद के चार चरणों में 18-18 मात्राएँ, अंत में 12 तथा 1, 6, 11, 16वीं मात्रा पर लघु अनिवार्य होता है।",
    rule: "• 18 मात्रा प्रति चरण; अंत में लघु-गुरु (१ २)।",
    workLabel: "उदाहरण",
    workText: "चलाचल चलाचल अकेले निडर,\nचलेंगे हजारों, चलेगा जिधर।",
    moreEx: []
  },
  {
    id: "m_sagun",
    maapniType: "maapni_mukt",
    name: "सगुण छंद (सम मात्रिक • 19 मात्रा)",
    sub: "19 मात्रा • 1, 6, 11, 16, 19 लघु • अंत में 121",
    def: "सगुण छंद के प्रत्येक चरण में 19 मात्राएँ होती हैं; आदि में 1, अंत में 121 तथा 1, 6, 11, 16, 19वीं मात्रा लघु होती है।",
    rule: "• 19 मात्रा प्रति चरण; अंत में जगण (१ २ १)।",
    workLabel: "उदाहरण",
    workText: "सगुण पञ्च चारौ जुगन वन्दनीय,\nअहो मीत, प्यारे भजौ मातु सीय।",
    moreEx: []
  },
  {
    id: "m_shastra",
    maapniType: "maapni_mukt",
    name: "शास्त्र छंद (सम मात्रिक • 20 मात्रा)",
    sub: "20 मात्रा • 1, 8, 15, 20 लघु • अंत में 21",
    def: "शास्त्र छंद के प्रत्येक चरण में 20 मात्राएँ होती हैं, अंत में 21 तथा 1, 8, 15, 20वीं मात्रा लघु होती है।",
    rule: "• 20 मात्रा प्रति चरण; अंत में गुरु-लघु (२ १)।",
    workLabel: "उदाहरण",
    workText: "मुनीके लोक लहिये शास्त्र आनंद,\nसदा चित लाय भजिये नन्द के नन्द।",
    moreEx: []
  },
  {
    id: "m_radhika",
    maapniType: "maapni_mukt",
    name: "राधिका छंद (सम मात्रिक • 22 मात्रा)",
    sub: "22 मात्रा • 13 + 9 पर यति",
    def: "राधिका 22 मात्राओं का मधुर सम मात्रिक छंद है जिसमें 13 और 9 मात्राओं पर यति तथा यति के पहले व बाद में त्रिकल आता है।",
    rule: "• 22 मात्रा प्रति चरण (13 + 9 पर यति)।",
    workLabel: "उदाहरण",
    workText: "मन में रहता है काम, राम वाणी में।",
    moreEx: []
  },
  {
    id: "m_kundal_udiyana",
    maapniType: "maapni_mukt",
    name: "कुण्डल एवं उड़ियाना छंद (सम मात्रिक • 22 मात्रा)",
    sub: "22 मात्रा • 12 + 10 पर यति • कुण्डल अंत २२, उड़ियाना अंत २",
    def: "12 व 10 की यति से 22 मात्राओं के अंत में यदि दो गुरु (२२) हों तो कुण्डल और एक गुरु (२) हो तो उड़ियाना छंद कहलाता है।",
    rule: "• 22 मात्रा प्रति चरण (12 + 10 यति)।",
    workLabel: "मात्रा विधान",
    workText: "12 मात्रा + 10 मात्रा = 22 मात्रा (कुण्डल अंत २२ / उड़ियाना अंत २)।",
    moreEx: []
  },
  {
    id: "m_bihari",
    maapniType: "maapni_mukt",
    name: "बिहारी छंद (सम मात्रिक • 22 मात्रा)",
    sub: "22 मात्रा • 14 + 8 पर यति • 5, 6, 11, 12, 17, 18 लघु",
    def: "बिहारी छंद के प्रत्येक चरण में 14+8=22 मात्राएँ होती हैं तथा 5, 6, 11, 12, 17, 18वीं मात्रा लघु होती है।",
    rule: "• 22 मात्रा प्रति चरण (14 + 8 यति)।",
    workLabel: "उदाहरण",
    workText: "लाचार बड़ा आज पड़ा हाथ बढ़ाओ,\nहे श्याम फँसी नाव इसे पार लगाओ।",
    moreEx: []
  },
  {
    id: "m_digpal",
    maapniType: "maapni_mukt",
    name: "दिगपाल / मृदुगति छंद (सम मात्रिक • 24 मात्रा)",
    sub: "24 मात्रा • 12 + 12 पर यति • 5, 8, 17, 20 लघु",
    def: "दिगपाल (मृदुगति) 24 मात्राओं का सम मात्रिक छंद है जिसमें 12-12 मात्राओं पर यति होती है।",
    rule: "• 24 मात्रा प्रति चरण (12 + 12 यति)।",
    workLabel: "उदाहरण",
    workText: "सविता विराज दोई, दिक्पाल छन्द सोई,\nसो बुद्धि मंत प्राणी, जो राम शरण होई।",
    moreEx: []
  },
  {
    id: "m_shuddh_geeta",
    maapniType: "maapni_mukt",
    name: "शुद्ध गीता छंद (सम मात्रिक • 27 मात्रा)",
    sub: "27 मात्रा • 14 + 13 पर यति • 3, 10, 17, 24, 27 लघु",
    def: "शुद्ध गीता छंद के प्रत्येक चरण में 27 मात्राएँ (14 व 13 पर यति), आदि में 21 तथा 3, 10, 17, 24, 27वीं मात्रा लघु होती है।",
    rule: "• 27 मात्रा प्रति चरण (14 + 13 यति)।",
    workLabel: "उदाहरण",
    workText: "मत्त चौदा और तेरा, शुद्ध गीता ग्वाल धार,\nध्याय श्री राधा रमण को, जन्म अपनों ले सुधार।",
    moreEx: []
  },
  {
    id: "m_tribhangi",
    maapniType: "maapni_mukt",
    name: "त्रिभंगी छंद (सम मात्रिक • 32 मात्रा)",
    sub: "32 मात्रा • 10 + 8 + 8 + 6 पर यति • अंत में गुरु (२)",
    def: "त्रिभंगी 32 मात्राओं का ओजपूर्ण सम मात्रिक छंद है जिसमें 10, 8, 8 और 6 मात्राओं पर यति तथा चरणांत में गुरु (२) होता है।",
    rule: "• 32 मात्रा प्रति चरण (10 + 8 + 8 + 6 यति, अंत में गुरु २)।",
    workLabel: "मात्रा विधान",
    workText: "10 + 8 + 8 + 6 = 32 मात्रा (चरणांत में गुरु २)।",
    moreEx: []
  }
];

var VARNIK_CHHAND_CATALOG = [
  {
    id: "v_shailsuta",
    name: "शैलसुता छंद (वर्णिक)",
    varnaCount: 37,
    matraSum: 51,
    pattern12: "1111212112121121211212112121121211212",
    laghuGuruStr: "लल + ललगा × 7",
    ganaFormula: "लघु(ल) + लघु(ल) + [लघु(ल) + लघु(ल) + यगण(लगागा) + लघु(ल)] × 7",
    sub: "37 वर्ण • लल + ललगा × 7",
    def: "शैलसुता एक दीर्घ लयबद्ध वर्णिक छंद है जिसमें प्रारंभ के दो लघु वर्णों (लल) के पश्चात् सात बार 'ललगा' आवृत्ति का विधान मिलता है।",
    rule: "• वर्णिक विधान: लल + (ललगा × 7) = 37 वर्ण।\n• प्रत्येक आवृत्ति में लघु-लघु-लघु-गुरु-लघु की छंद-लय गति देती है।",
    distinction: "अन्य दीर्घ छंदों से इसका भेद 37 वर्णों की संख्या और 'लल + (ललगा × 7)' के आवर्ती क्रम से होता है।",
    example: "नवल सुधा बहे, मधु गीत हो, नव प्रीत हो, सुख दीप हो, नव राग हो, शुभ भोर हो, जन मीत हो।\nसरस कला खिले, नव गीत हो, मधु प्रीत हो, हर दीप हो, जन राग हो, नव भोर हो, सुख मीत हो॥"
  },
  {
    id: "v_motanak_22_112",
    name: "मोटनक छंद (वर्णिक • 22+112×3)",
    varnaCount: 11,
    matraSum: 16,
    pattern12: "22112112112",
    laghuGuruStr: "गागा + सगण × 3 (22 112 112 112)",
    ganaFormula: "गुरु(गा) + गुरु(गा) + सगण(ललगा) × 3",
    sub: "11 वर्ण • 22 112 112 112",
    def: "इस वर्णिक विधान में प्रारंभ में दो गुरु (गागा) और उसके बाद तीन सगण (ललगा × 3) का क्रम आता है।",
    rule: "• वर्णिक विधान: 22 112 112 112 (11 वर्ण)।\n• सगण (ललगा) की त्रिगुण आवृत्ति से छंद में स्पष्ट उठान आता है।",
    distinction: "जहाँ 'मोटनक (221 121 121 12)' में तगण व जगण आते हैं, वहीं इस रूप में प्रारंभ में दो गुरु और तीन सगण होते हैं।",
    example: "आशा नव दीप जले मन में।\nगूँजे मधु गीत सुहावन में॥"
  },
  {
    id: "v_vam_varnik",
    name: "वाम छंद (वर्णिक)",
    varnaCount: 24,
    matraSum: 33,
    pattern12: "121121121121121121121122",
    laghuGuruStr: "लगाल × 7 + लगागा",
    ganaFormula: "जगण(लगाल) × 7 + यगण(लगागा) + गुरु(गा)",
    sub: "24 वर्ण • लगाल × 7 + लगागा",
    def: "वाम वर्णिक छंद में सात बार 'लगाल' (जगण) और अंत में 'लगागा' का क्रम होता है (कुल 24 वर्ण)।",
    rule: "• वर्णिक विधान: (लगाल × 7) + लगागा = 24 वर्ण।\n• सात जगणों के बाद अंत में गुरु-युक्त समापन इसकी पहचान है।",
    distinction: "मुक्तहरा (लगाल × 8) के अंतिम चरण में लघु वर्ण आता है, जबकि वाम के अंत में 'लगागा' होता है।",
    example: "सदा मन मंदिर में सुख दीप जले, मधु गीत सुहावन गाए।\nअरे जग जीवन में करुणा रस घोल, नया युग प्रेम सजाए॥"
  },
  {
    id: "v_muktahara",
    name: "मुक्तहरा छंद / सवैया (वर्णिक)",
    varnaCount: 24,
    matraSum: 32,
    pattern12: "121121121121121121121121",
    laghuGuruStr: "लगाल × 8",
    ganaFormula: "जगण(लगाल) × 8",
    sub: "24 वर्ण • लगाल × 8",
    def: "मुक्तहरा छंद में आठ बार 'लगाल' (जगण) का सम गण-क्रम आता है, जिससे प्रत्येक चरण में 24 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: जगण (लगाल) × 8 = 24 वर्ण।\n• आठ सम जगणों की संतुलित आवृत्ति से छंद में प्रवाहमय गति बनती है।",
    distinction: "आभार (गागाल × 8) और गंगोदक (गालगा × 8) भी 24 वर्ण के हैं, पर उनके गण क्रमशः तगण और रगण पर आधारित हैं।",
    example: "सदा मन मंदिर में सुख दीप जले, मधु गीत सुहावन गाव।\nअरे जग जीवन में करुणा रस घोल, नया युग प्रेम सजाव॥"
  },
  {
    id: "v_abhar_varnik",
    name: "आभार छंद (वर्णिक)",
    varnaCount: 24,
    matraSum: 40,
    pattern12: "221221221221221221221221",
    laghuGuruStr: "गागाल × 8",
    ganaFormula: "तगण(गागाल) × 8",
    sub: "24 वर्ण • गागाल × 8",
    def: "आभार वर्णिक छंद में आठ तगणों (गागाल) का क्रम होता है, जिसके फलस्वरूप प्रत्येक चरण में 24 वर्ण बनते हैं।",
    rule: "• वर्णिक विधान: तगण (गागाल) × 8 = 24 वर्ण।\n• गुरु-गुरु-लघु की आवृत्ति से ओज व दृढ़ता का भाव उभरता है।",
    distinction: "24 वर्णों में जहाँ मुक्तहरा में जगण और गंगोदक में रगण आता है, वहाँ आभार में तगण आता है।",
    example: "आभार, सद्भाव, सम्मान, उत्थान, आलोक, संदेश, आकाश, उल्लास।\nसंगीत, सौन्दर्य, संस्कार, आनंद, संकल्प, संयोग, साकार, विश्वास॥"
  },
  {
    id: "v_gangodak",
    name: "गंगोदक छंद (वर्णिक)",
    varnaCount: 24,
    matraSum: 40,
    pattern12: "212212212212212212212212",
    laghuGuruStr: "गालगा × 8",
    ganaFormula: "रगण(गालगा) × 8",
    sub: "24 वर्ण • गालगा × 8",
    def: "गंगोदक वर्णिक छंद में आठ रगणों (गालगा) का क्रम आता है (कुल 24 वर्ण)।",
    rule: "• वर्णिक विधान: रगण (गालगा) × 8 = 24 वर्ण।\n• गुरु-लघु-गुरु की तरंग-लय से प्रवाहपूर्ण गति उत्पन्न होती है।",
    distinction: "अन्य 24-वर्णिक छंदों से इसका भेद आठ रगणों (गालगा) के नियमित क्रम से होता है।",
    example: "नीर में जान है, गीत में तान है, प्रेम ही प्राण है, देश की शान है।\nद्वेष ही दूर हो, शोक भी चूर हो, शांति की धार हो, सत्य का मान है॥"
  },
  {
    id: "v_chakor_varnik",
    name: "चकोर छंद / सवैया (वर्णिक)",
    varnaCount: 23,
    matraSum: 31,
    pattern12: "21121121121121121121121",
    laghuGuruStr: "गालल × 7 + गाल (भानस × 7 + गाल)",
    ganaFormula: "भगण(भानस) × 7 + गाल(गाल)",
    sub: "23 वर्ण • गालल × 7 + गाल",
    def: "चकोर सवैया/वर्णिक छंद में सात भगणों (गालल / भानस) के पश्चात् अंत में 'गाल' आता है (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (भगण × 7) + गाल = 23 वर्ण।\n• अंतिम चरणांत में गुरु-लघु (गाल) का विधान है।",
    distinction: "मत्तगयंद/मालती में अंत में 'गागा' आता है, जबकि चकोर में अंत में 'गाल' और मदिरा में केवल 'गा' रहता है।",
    example: "पावन रात सुहावन भावन, नेह चकोर सुधा रस पान।\nज्योति जले उर मंदिर में नित, नूतन गीत सुहावन गान॥"
  },
  {
    id: "v_mattagayand_malati",
    name: "मत्तगयंद / मालती सवैया (वर्णिक)",
    varnaCount: 23,
    matraSum: 32,
    pattern12: "21121121121121121121122",
    laghuGuruStr: "गालल × 7 + गागा",
    ganaFormula: "भगण(भानस) × 7 + गुरु-गुरु(गागा)",
    sub: "23 वर्ण • गालल × 7 + गागा",
    def: "मत्तगयंद (मालती) सवैया वर्णिक छंद के प्रत्येक चरण में सात भगण और अंत में दो गुरु (गागा) होते हैं (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (भगण × 7) + गागा = 23 वर्ण।\n• सवैयों में यह सर्वाधिक प्रचलित व सुमधुर छंद है।",
    distinction: "चकोर (अंत में गाल) व मदिरा (22 वर्ण, अंत में गा) से इसका अंतर 23 वर्ण और अंत में दो गुरु (गागा) से होता है।",
    example: "या लकुटी अरु कामरिया पर, राज तिहूँ पुर को तजि डारौं।\nआठहु सिद्धि नवो निधि को सुख, नन्द कि गाइ चराइ बिसारौं॥"
  },
  {
    id: "v_sumukhi_varnik",
    name: "सुमुखि छंद (वर्णिक)",
    varnaCount: 23,
    matraSum: 31,
    pattern12: "12112112112112112112112",
    laghuGuruStr: "लगाल × 7 + लगा",
    ganaFormula: "जगण(लगाल) × 7 + लगा",
    sub: "23 वर्ण • लगाल × 7 + लगा",
    def: "सुमुखि वर्णिक छंद में सात बार 'लगाल' (जगण) और अंत में 'लगा' का क्रम आता है (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (लगाल × 7) + लगा = 23 वर्ण।\n• अंत में लघु-गुरु (लगा) का समापन विधान है।",
    distinction: "सर्वगामी (गागाल × 7 + गागा) के विपरीत इसमें जगण और अंत में लघु-गुरु (लगा) का प्रयोग होता है।",
    example: "सुधा रस पान करो मन से, मधु गीत सुहावन गावन रे।\nखिला नव फूल बयार बही, ऋतुराज सुहावन आवन रे॥"
  },
  {
    id: "v_sarvagami",
    name: "सर्वगामी छंद (वर्णिक)",
    varnaCount: 23,
    matraSum: 39,
    pattern12: "22122122122122122122122",
    laghuGuruStr: "गागाल × 7 + गागा",
    ganaFormula: "तगण(गागाल) × 7 + गागा",
    sub: "23 वर्ण • गागाल × 7 + गागा",
    def: "सर्वगामी वर्णिक छंद में सात तगणों (गागाल) के पश्चात् अंत में दो गुरु (गागा) आते हैं (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (गागाल × 7) + गागा = 23 वर्ण।\n• गुरु-बहुल लय से छंद में गंभीरता व ओज आता है।",
    distinction: "मत्तगयंद में भगण होते हैं, जबकि सर्वगामी में तगण का क्रम रहता है।",
    example: "आनंद की ज्योति जागे सदा, साधना गीत गावे सदा देश में ही।\nसद्भाव की राह साधी रहे, भावना दीप बाजे सदा वेश में ही॥"
  },
  {
    id: "v_madira_savaiya",
    name: "मदिरा सवैया छंद (वर्णिक)",
    varnaCount: 22,
    matraSum: 30,
    pattern12: "2112112112112112112112",
    laghuGuruStr: "गालल × 7 + गा",
    ganaFormula: "भगण(भानस) × 7 + गुरु(गा)",
    sub: "22 वर्ण • गालल × 7 + गा",
    def: "मदिरा सवैया (मत्तगयंद से एक वर्ण कम, 22 वर्ण) में सात भगण और अंत में एक गुरु (गा) वर्ण होता है।",
    rule: "• वर्णिक विधान: (भगण × 7) + गा = 22 वर्ण।\n• सात भगणों के बाद अंतिम एक गुरु वर्ण मदिरा सवैया की पहचान है।",
    distinction: "मत्तगयंद में 23 वर्ण और अंत में दो गुरु (गागा) होते हैं, जबकि मदिरा में 22 वर्ण और अंत में एक गुरु (गा) होता है।",
    example: "कोमल भाव भरे मन में जब, गीत सुहावन नित्य जगे।\nपावन नेह सुधा रस घोलत, प्राण सभी नव पंख लगे॥"
  },
  {
    id: "v_mandarmala",
    name: "मन्दारमाला छंद (वर्णिक)",
    varnaCount: 22,
    matraSum: 37,
    pattern12: "2212212212212212212212",
    laghuGuruStr: "गागाल × 7 + गा",
    ganaFormula: "तगण(गागाल) × 7 + गुरु(गा)",
    sub: "22 वर्ण • गागाल × 7 + गा",
    def: "मन्दारमाला वर्णिक छंद में सात तगणों (गागाल) के पश्चात् अंत में एक गुरु (गा) आता है (कुल 22 वर्ण)।",
    rule: "• वर्णिक विधान: (गागाल × 7) + गा = 22 वर्ण।\n• सात तगणों के साथ अंतिम गुरु वर्ण इसका विधान है।",
    distinction: "मदिरा सवैया (22 वर्ण) में भगण होते हैं, पर मन्दारमाला में तगण का क्रम आता है।",
    example: "आनंद की ज्योति जागे सदा, साधना गीत गावे सदा देश में।\nसद्भाव की राह साधी रहे, भावना दीप बाजे सदा वेश में॥"
  },
  {
    id: "v_manhans",
    name: "मनहंस छंद (वर्णिक)",
    varnaCount: 18,
    matraSum: 24,
    pattern12: "111212111212111212",
    laghuGuruStr: "ललगालगा × 3",
    ganaFormula: "[नगण(ललल) + यगण(लगागा)] × 3",
    sub: "18 वर्ण • ललगालगा × 3",
    def: "मनहंस वर्णिक छंद में 'ललगालगा' का छः-वर्णीय समूह तीन बार आता है, जिससे कुल 18 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: (ललगालगा) × 3 = 18 वर्ण।\n• लघु व गुरु के सुव्यवस्थित आवर्तन से स्वाभाविक लय बनती है।",
    distinction: "18 वर्णों के इस रूप में 6-6 वर्णों के तीन समान खंड स्पष्ट दिखाई देते हैं।",
    example: "नवल प्रात में विहग गा रहे, मधुर गीत से।\nसुमन फूल से पवन डोलती, सरस प्रीत से॥"
  },
  {
    id: "v_vasanti",
    name: "वासन्ती छंद (वर्णिक)",
    varnaCount: 14,
    matraSum: 24,
    pattern12: "22222111122222",
    laghuGuruStr: "गागागा गागाल, ललल गागागा गागा",
    ganaFormula: "मगण(गागागा) + तगण(गागाल) + नगण(ललल) + मगण(गागागा) + गागा",
    sub: "14 वर्ण • गागागा गागाल, ललल गागागा गागा",
    def: "वासन्ती वर्णिक छंद 14 वर्णों का विधान है, जिसमें मगण, तगण, नगण, मगण और अंत में दो गुरु का सुमधुर संयोजन आता है।",
    rule: "• वर्णिक विधान: गागागा गागाल, ललल गागागा गागा = 14 वर्ण।\n• वसंत ऋतु की माधुर्य-लय के अनुकूल इसका चरण-गठन है।",
    distinction: "वसंततिलका (14 वर्ण • त, भ, ज, ज, गु, गु) से इसका गण-क्रम (म, त, न, म, गु, गु) भिन्न है।",
    example: "आया मीठा फागुन, सरसों फूली सारी।\nगाती मीठी कोयल, कलिका जूही प्यारी॥"
  },
  {
    id: "v_maya_varnik",
    name: "माया छंद (वर्णिक)",
    varnaCount: 13,
    matraSum: 22,
    pattern12: "2222211221122",
    laghuGuruStr: "गागागा गागाल, लगागा ललगा गा",
    ganaFormula: "मगण(गागागा) + तगण(गागाल) + यगण(लगागा) + सगण(ललगा) + गा",
    sub: "13 वर्ण • माया गण-विधान",
    def: "माया वर्णिक छंद में 13 वर्णों का विधान है जिसमें प्रारंभ में दीर्घ गण (मगण, तगण) और उत्तरार्ध में यगण, सगण व गुरु का संतुलन रहता है।",
    rule: "• वर्णिक विधान: 13 वर्ण।\n• प्रारंभ की गुरु-लय के बाद लघु-गुरु का संतुलित प्रवाह आता है।",
    distinction: "राधा छंद भी 13 वर्णों का है, पर उसका गण-क्रम माया छंद से अलग है।",
    example: "माया भारी है जग की, सत्य न भूलो।\nआशा की बाती उर में, नित्य जला लो॥"
  },
  {
    id: "v_sundari_drutavilambit",
    name: "सुंदरी / द्रुतविलम्बित छंद (वर्णिक)",
    varnaCount: 12,
    matraSum: 16,
    pattern12: "111211211212",
    laghuGuruStr: "ललल गालल गालल गालगा",
    ganaFormula: "नगण(ललल) + भगण(भानस) + भगण(भानस) + रगण(रगण)",
    sub: "12 वर्ण • न, भ, भ, र",
    def: "द्रुतविलम्बित (सुंदरी) 12 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसके प्रत्येक चरण में नगण, भगण, भगण और रगण आते हैं।",
    rule: "• कुल 12 वर्ण प्रति चरण।\n• गण क्रम: नगण + भगण + भगण + रगण।",
    distinction: "भुजंगप्रयात (12 वर्ण) में चार यगण आते हैं, जबकि द्रुतविलम्बित में न, भ, भ, र गण आते हैं।",
    example: "दिवस बीत गया, रजनी ढली।\nमधु बयार बही, कलिका खिली॥"
  },
  {
    id: "v_vanmali_varnik",
    name: "वनमाली छंद (वर्णिक)",
    varnaCount: 12,
    matraSum: 18,
    pattern12: "221211221211",
    laghuGuruStr: "गागाल गालल गागाल गालल",
    ganaFormula: "तगण(गागाल) + भगण(भानस) + तगण(गागाल) + भगण(भानस)",
    sub: "12 वर्ण • त, भ, त, भ",
    def: "वनमाली वर्णिक छंद में 12 वर्ण होते हैं और गण-क्रम तगण, भगण, तगण तथा भगण का सम रूप आता है।",
    rule: "• वर्णिक विधान: गागाल गालल गागाल गालल = 12 वर्ण।\n• तगण व भगण के एकांतर क्रम से छंद की लय सधती है।",
    distinction: "12 वर्णों में भुजंगप्रयात (यगण × 4) और द्रुतविलम्बित (न, भ, भ, र) से इसका गण-क्रम स्पष्टतः भिन्न है।",
    example: "आशा जगे मन, गाता सुहावन।\nशोभा बढ़े बन, भाता सुपावन॥"
  },
  {
    id: "v_shail_varnik",
    name: "शैल छंद (वर्णिक)",
    varnaCount: 12,
    matraSum: 19,
    pattern12: "122122122121",
    laghuGuruStr: "लगागा × 3 + लगाल",
    ganaFormula: "यगण(लगागा) × 3 + जगण(लगाल)",
    sub: "12 वर्ण • लगागा × 3 + लगाल",
    def: "शैल वर्णिक छंद में 12 वर्ण होते हैं, जिनमें तीन यगण (लगागा × 3) के बाद अंत में एक जगण (लगाल) आता है।",
    rule: "• वर्णिक विधान: (लगागा × 3) + लगाल = 12 वर्ण।\n• तीन यगण के पश्चात् अंत में जगण इसका विशिष्ट भेद है।",
    distinction: "भुजंगप्रयात में चौथा गण भी यगण आता है, जबकि शैल छंद में अंतिम गण जगण आता है।",
    example: "सदा शैल ऊँचा खड़ा शानदार।\nसदा देश ऊँचा रहे मानदार॥"
  },
  {
    id: "v_upendravajra",
    name: "उपेंद्रवज्रा छंद (सम वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 17,
    pattern12: "12122112122",
    laghuGuruStr: "लगाल गागाल, लगाल गागा",
    ganaFormula: "जगण(लगाल) + तगण(गागाल) + जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • ज, त, ज, गु, गु",
    def: "उपेंद्रवज्रा 11 वर्णों का सम वर्णिक छंद है जिसका पहला गण जगण, दूसरा तगण, तीसरा जगण और अंत में दो गुरु होते हैं।",
    rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: जगण + तगण + जगण + गुरु + गुरु।",
    distinction: "इंद्रवज्रा और उपेंद्रवज्रा दोनों 11 वर्ण के हैं, पर इंद्रवज्रा का प्रारंभ तगण और उपेंद्रवज्रा का प्रारंभ जगण से होता है।",
    example: "त्वमेव माता च पिता त्वमेव,\nत्वमेव बन्धुश्च सखा त्वमेव।।"
  },
  {
    id: "v_indravajra",
    name: "इंद्रवज्रा छंद (सम वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 18,
    pattern12: "22122112122",
    laghuGuruStr: "221 221 121 22",
    ganaFormula: "तगण(गागाल) + तगण(गागाल) + जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • त, त, ज, गु, गु",
    def: "इंद्रवज्रा 11 वर्णों का सम वर्णिक छंद है जिसके प्रत्येक चरण में दो तगण, एक जगण और अंत में दो गुरु आते हैं।",
    rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: तगण + तगण + जगण + गुरु + गुरु।",
    distinction: "प्रारंभ तगण से होने के कारण यह उपेंद्रवज्रा (प्रारंभ जगण) से भिन्न है; दोनों के मिश्रण से 'उपजाति' बनती है।",
    example: "स्यात् पावकः शीतलतामुपेयात्,\nरेतः पिपासुर्लभते कदाचित्।।"
  },
  {
    id: "v_motanak_221_121",
    name: "मोटनक छंद (वर्णिक • 221 121 121 12)",
    varnaCount: 11,
    matraSum: 16,
    pattern12: "22112112112",
    laghuGuruStr: "221 121 121 12",
    ganaFormula: "तगण(गागाल) + जगण(लगाल) + जगण(लगाल) + लघु-गुरु(लगा)",
    sub: "11 वर्ण • 221 121 121 12",
    def: "मोटनक वर्णिक छंद में 11 वर्णों के अंतर्गत तगण, दो जगण और अंत में लघु-गुरु का क्रम आता है।",
    rule: "• वर्णिक विधान: 221 121 121 12 (11 वर्ण)।\n• तगण के बाद दो जगणों और अंत में लघु-गुरु की लय बनती है।",
    distinction: "अन्य 11-वर्णिक छंदों से इसका भेद तगण व द्विजगण के साथ लघु-गुरु समापन से होता है।",
    example: "गाता मन गीत सुहावन है।\nआता नव प्रात सुहावन है॥"
  },
  {
    id: "v_dodhak_varnik",
    name: "दोधक छंद (वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 16,
    pattern12: "21121121122",
    laghuGuruStr: "भानस × 3 + गागा",
    ganaFormula: "भगण(भानस) × 3 + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • भ, भ, भ, गु, गु",
    def: "दोधक 11 वर्णों का सम वर्णिक छंद है जिसके प्रत्येक चरण में तीन भगण और अंत में दो गुरु आते हैं।",
    rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: भगण × 3 + गुरु + गुरु।",
    distinction: "तीन भगणों के साथ अंत में दो गुरु होने से यह इंद्रवज्रा व उपेंद्रवज्रा से स्पष्टतः भिन्न है।",
    example: "कोमल भाव, सुधीर विचार,\nप्रीति सुधा झरती हर बार।।"
  },
  {
    id: "v_vighavankmala",
    name: "विघवंकमाला छंद (वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 19,
    pattern12: "22122122122",
    laghuGuruStr: "221 221 221 22",
    ganaFormula: "तगण(गागाल) × 3 + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • 221 221 221 22",
    def: "विघवंकमाला वर्णिक छंद में 11 वर्ण होते हैं, जिनमें तीन तगण और अंत में दो गुरु आते हैं।",
    rule: "• वर्णिक विधान: तगण × 3 + गुरु-गुरु = 11 वर्ण।\n• तगण की त्रिगुण आवृत्ति से छंद में दृढ़ लय बनती है।",
    distinction: "इंद्रवज्रा में तीसरा गण जगण होता है, जबकि विघवंकमाला में तीनों गण तगण होते हैं।",
    example: "आशा जगाएँ सदा देश में ही।\nगाथा सुनाएँ सदा वेश में ही॥"
  },
  {
    id: "v_anandvardhak",
    name: "आनन्दवर्धक छंद (वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 19,
    pattern12: "21222122212",
    laghuGuruStr: "2122 2122 212",
    ganaFormula: "रगण + गुरु (2122) + रगण + गुरु (2122) + रगण(212)",
    sub: "11 वर्ण • 2122 2122 212",
    def: "आनन्दवर्धक वर्णिक छंद में 11 वर्णों का '2122 2122 212' समूह आता है जो आह्लाद व रसात्मकता का भाव देता है।",
    rule: "• वर्णिक विधान: 2122 2122 212 (11 वर्ण)।\n• गुरु-लघु-गुरु-गुरु के आवर्त से मधुर गति बनती है।",
    distinction: "11 वर्णों के अन्य छंदों से इसका भेद '2122 2122 212' वर्ण-विन्यास से होता है।",
    example: "प्रीति की गंगा बहे आनंद में।\nज्योति की धारा बहे श्री छंद में॥"
  },
  {
    id: "v_samyut_varnik",
    name: "संयुत छंद (वर्णिक • 10 वर्ण)",
    varnaCount: 10,
    matraSum: 14,
    pattern12: "1121211212",
    laghuGuruStr: "11212 11212",
    ganaFormula: "सगण + लगा (11212) × 2",
    sub: "10 वर्ण • 11212 11212",
    def: "संयुत वर्णिक छंद में 10 वर्ण होते हैं जो '11212' के दो समान संयोजनों से मिलकर बनते हैं।",
    rule: "• वर्णिक विधान: 11212 + 11212 = 10 वर्ण।\n• दो समान पंच-वर्णीय खंडों से छंद को समरूपता मिलती है।",
    distinction: "मयूरी और बाला (10 वर्ण) से इसका अंतर 11212 के द्वि-खंड विन्यास में निहित है।",
    example: "नव प्रात है, मधु गीत है।\nमन में सजी नव प्रीत है॥"
  },
  {
    id: "v_mayuri_varnik",
    name: "मयूरी छंद (वर्णिक • 10 वर्ण)",
    varnaCount: 10,
    matraSum: 16,
    pattern12: "2121212122",
    laghuGuruStr: "21 21 21 21 22",
    ganaFormula: "गुरु-लघु(२१) × 4 + गुरु-गुरु(२२)",
    sub: "10 वर्ण • 21 21 21 21 22",
    def: "मयूरी वर्णिक छंद में चार बार गुरु-लघु (२१) और अंत में दो गुरु (२२) आते हैं (कुल 10 वर्ण)।",
    rule: "• वर्णिक विधान: (२१ × 4) + २२ = 10 वर्ण।\n• अंत में दो गुरु वर्णों से छंद को विराम मिलता है।",
    distinction: "चार बार २१ के बाद अंत में २२ आना मयूरी की प्रमुख विशेषता है।",
    example: "नाचता मयूर बाग में है।\nगूँजता सुहाग राग में है॥"
  },
  {
    id: "v_bala_varnik",
    name: "बाला / छंद बाला (वर्णिक • 10 वर्ण)",
    varnaCount: 10,
    matraSum: 17,
    pattern12: "2122122122",
    laghuGuruStr: "212 212 212 2",
    ganaFormula: "रगण(गालगा) × 3 + गुरु(गा)",
    sub: "10 वर्ण • 212 212 212 2",
    def: "बाला (छंद बाला) वर्णिक छंद में 10 वर्ण होते हैं जिनमें तीन रगण और अंत में एक गुरु का विधान है।",
    rule: "• वर्णिक विधान: (रगण × 3) + गुरु = 10 वर्ण।\n• तीन रगणों के पश्चात् अंत में गुरु वर्ण आता है।",
    distinction: "महालक्ष्मी छंद में 9 वर्ण (रगण × 3) होते हैं, जबकि बाला में अंत में एक गुरु जुड़कर 10 वर्ण होते हैं।",
    example: "गीत गाती बहारें यहाँ हैं।\nप्रीत लाती फुहारें यहाँ हैं॥"
  },
  {
    id: "v_subhodar",
    name: "सुभोदर छंद (वर्णिक • 9 वर्ण)",
    varnaCount: 9,
    matraSum: 12,
    pattern12: "211211211",
    laghuGuruStr: "211 211 211",
    ganaFormula: "भगण(भानस) × 3",
    sub: "9 वर्ण • 211 211 211",
    def: "सुभोदर वर्णिक छंद के प्रत्येक चरण में तीन भगण आते हैं, जिससे कुल 9 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: भगण × 3 = 9 वर्ण।\n• तीन भगणों की सम लय से छंद को स्पष्टता मिलती है।",
    distinction: "महालक्ष्मी छंद (9 वर्ण) में रगण × 3 आता है, जबकि सुभोदर में भगण × 3 आता है।",
    example: "पावन भाव जगे मन।\nगावन गीत सुहावन॥"
  },
  {
    id: "v_mahalakshmi_varnik",
    name: "महालक्ष्मी छंद (वर्णिक • 9 वर्ण)",
    varnaCount: 9,
    matraSum: 15,
    pattern12: "212212212",
    laghuGuruStr: "212 212 212",
    ganaFormula: "रगण(गालगा) × 3",
    sub: "9 वर्ण • 212 212 212",
    def: "महालक्ष्मी वर्णिक छंद में 9 वर्ण होते हैं और प्रत्येक चरण में तीन रगण का क्रम आता है।",
    rule: "• वर्णिक विधान: रगण × 3 = 9 वर्ण।\n• तीन रगणों के क्रम से श्री व समृद्धि की लय उभरती है।",
    distinction: "सुभोदर (9 वर्ण) में भगण × 3 और महालक्ष्मी (9 वर्ण) में रगण × 3 का भेद है।",
    example: "शांति की ज्योति जागे सदा।\nकीर्ति की गूँज छाए सदा॥"
  },
  {
    id: "v_manavak",
    name: "माणवक छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "21122112",
    laghuGuruStr: "2112 2112",
    ganaFormula: "भगण + गुरु (2112) × 2",
    sub: "8 वर्ण • 2112 2112",
    def: "माणवक वर्णिक छंद में 8 वर्णों का '2112 2112' विधान आता है, जहाँ प्रारंभ व अंत में गुरु और बीच में दो लघु वर्ण होते हैं।",
    rule: "• वर्णिक विधान: 2112 + 2112 = 8 वर्ण।\n• 4-4 वर्णों के दो सम संतुलित खंडों में छंद विभाजित है।",
    distinction: "प्रमाणिका (1212 × 4) और मल्लिका (2121 × 4) से इसका विन्यास '2112 2112' के कारण भिन्न है।",
    example: "कोमल सी बात कहे।\nपावन सी धार बहे॥"
  },
  {
    id: "v_narichika",
    name: "नारिचिका छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 13,
    pattern12: "22121212",
    laghuGuruStr: "221 212 12",
    ganaFormula: "तगण(गागाल) + रगण(गालगा) + लघु-गुरु(लगा)",
    sub: "8 वर्ण • 221 212 12",
    def: "नारिचिका वर्णिक छंद में 8 वर्ण होते हैं, जिनमें तगण, रगण और अंत में लघु-गुरु आता है।",
    rule: "• वर्णिक विधान: 221 212 12 = 8 वर्ण।\n• तगण व रगण के साथ लघु-गुरु अंत इसका नियम है।",
    distinction: "अन्य 8-वर्णिक छंदों (प्रमाणिका, मल्लिका, माणवक, ईश) से यह '221 212 12' क्रम से अलग पहचाना जाता है।",
    example: "नारी बनी सदा महा।\nगाती सदा सुधा कथा॥"
  },
  {
    id: "v_mallika_varnik",
    name: "मल्लिका छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "21212121",
    laghuGuruStr: "21 21 21 21",
    ganaFormula: "गुरु-लघु(२१) × 4",
    sub: "8 वर्ण • 21 21 21 21",
    def: "मल्लिका वर्णिक छंद में चार बार गुरु-लघु (२१ × 4) का क्रम आता है, जिससे कुल 8 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: गुरु-लघु (२१) × 4 = 8 वर्ण।\n• प्रत्येक युग्म में पहले गुरु और फिर लघु वर्ण आता है।",
    distinction: "प्रमाणिका में पहले लघु और फिर गुरु (१२ × 4) आता है, जबकि मल्लिका में पहले गुरु और फिर लघु (२१ × 4) आता है।",
    example: "गीत गात रात आव।\nदीप प्रात साथ लाव॥"
  },
  {
    id: "v_ish_chhand",
    name: "ईश छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "11212122",
    laghuGuruStr: "112 121 22",
    ganaFormula: "सगण(ललगा) + जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "8 वर्ण • 112 121 22",
    def: "ईश वर्णिक छंद में 8 वर्णों के अंतर्गत सगण, जगण और अंत में दो गुरु आते हैं।",
    rule: "• वर्णिक विधान: 112 121 22 = 8 वर्ण।\n• अंत में दो गुरु वर्णों से छंद पूर्ण होता है।",
    distinction: "8 वर्णों में यह '112 121 22' के विशिष्ट गण-क्रम के कारण पहचाना जाता है।",
    example: "हरि नाम लो सदा ही।\nसुख धाम हो यहीं ही॥"
  },
  {
    id: "v_pramanika_varnik",
    name: "प्रमाणिका छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "12121212",
    laghuGuruStr: "12 12 12 12",
    ganaFormula: "लघु-गुरु(१२) × 4",
    sub: "8 वर्ण • 12 12 12 12",
    def: "प्रमाणिका वर्णिक छंद के प्रत्येक चरण में चार बार लघु-गुरु (१२ × 4) का क्रम आता है (कुल 8 वर्ण)।",
    rule: "• वर्णिक विधान: लघु-गुरु (१२) × 4 = 8 वर्ण।\n• प्रत्येक चरण में आठ वर्ण निश्चित होते हैं।",
    distinction: "मल्लिका (२१ × 4) में गुरु पहले आता है, जबकि प्रमाणिका (१२ × 4) में लघु पहले और गुरु बाद में आता है।",
    example: "सदा जगे, न भै धरे।\nदया भरे, व्यथा हरे॥"
  },
  {
    id: "v_bhakti_varnik",
    name: "भक्ति छंद (वर्णिक • 7 वर्ण)",
    varnaCount: 7,
    matraSum: 12,
    pattern12: "2211222",
    laghuGuruStr: "221 1222",
    ganaFormula: "तगण(गागाल) + लगा + गागा",
    sub: "7 वर्ण • 221 1222",
    def: "भक्ति वर्णिक छंद में 7 वर्ण होते हैं जिनमें प्रारंभ में तगण और उसके बाद '1222' का क्रम आता है।",
    rule: "• वर्णिक विधान: 221 + 1222 = 7 वर्ण।\n• सात वर्णों में भक्ति भाव की लय सधती है।",
    distinction: "समानिका (7 वर्ण • 2121212) से इसका क्रम भिन्न है।",
    example: "भक्ती रस पी गाएँ।\nमुक्ती पथ को पाएँ॥"
  },
  {
    id: "v_samanika_varnik",
    name: "समानिका छंद (वर्णिक • 7 वर्ण)",
    varnaCount: 7,
    matraSum: 11,
    pattern12: "2121212",
    laghuGuruStr: "21 21 21 2",
    ganaFormula: "गुरु-लघु(२१) × 3 + गुरु(गा)",
    sub: "7 वर्ण • 21 21 21 2",
    def: "समानिका वर्णिक छंद में तीन बार गुरु-लघु (२१ × 3) और अंत में एक गुरु आता है (कुल 7 वर्ण)।",
    rule: "• वर्णिक विधान: (२१ × 3) + गा = 7 वर्ण।\n• सात वर्णों के सम-लय विधान से यह छंद बनता है।",
    distinction: "भक्ति छंद (7 वर्ण • 221 1222) से इसका गण-विन्यास स्पष्टतः भिन्न है।",
    example: "गीत गात रात है।\nप्रीत साथ बात है॥"
  },
  {
    id: "v_vimoha_varnik",
    name: "विमोहा छंद (वर्णिक • 6 वर्ण)",
    varnaCount: 6,
    matraSum: 10,
    pattern12: "212212",
    laghuGuruStr: "212 212",
    ganaFormula: "रगण(गालगा) × 2",
    sub: "6 वर्ण • 212 212",
    def: "विमोहा वर्णिक छंद में दो रगण आते हैं, जिससे कुल 6 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: रगण × 2 = 6 वर्ण।\n• दो रगणों के संतुलन से छंद की गति बनती है।",
    distinction: "सोमराजी (यगण × 2) और तिलका (सगण × 2) से यह दो रगणों के कारण भिन्न है।",
    example: "मोह जावे टला।\nज्ञान पावे कला॥"
  },
  {
    id: "v_somraji_varnik",
    name: "सोमराजी छंद (वर्णिक • 6 वर्ण)",
    varnaCount: 6,
    matraSum: 10,
    pattern12: "122122",
    laghuGuruStr: "122 122",
    ganaFormula: "यगण(लगागा) × 2",
    sub: "6 वर्ण • 122 122",
    def: "सोमराजी वर्णिक छंद में दो यगण का क्रम आता है (कुल 6 वर्ण)।",
    rule: "• वर्णिक विधान: यगण × 2 = 6 वर्ण।\n• दो यगणों से लघु-गुरु-गुरु की आवृत्ति बनती है।",
    distinction: "6 वर्णों में विमोहा (रगण × 2) और तिलका (सगण × 2) से इसका भेद दो यगणों से होता है।",
    example: "सुधा सी बहेगी।\nकथा ये कहेगी॥"
  },
  {
    id: "v_tilaka_varnik",
    name: "तिलका छंद (वर्णिक • 6 वर्ण)",
    varnaCount: 6,
    matraSum: 8,
    pattern12: "112112",
    laghuGuruStr: "112 112",
    ganaFormula: "सगण(ललगा) × 2",
    sub: "6 वर्ण • 112 112",
    def: "तिलका वर्णिक छंद के प्रत्येक चरण में दो सगण आते हैं, जिससे कुल 6 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: सगण × 2 = 6 वर्ण।\n• दो लघु और एक गुरु की द्विवृत्ति से छंद सधता है।",
    distinction: "विमोहा व सोमराजी से तिलका का भेद दो सगणों से होता है।",
    example: "नव भाल सजे।\nमधु गीत गुँजे॥"
  },
  {
    id: "v_yashoda_varnik",
    name: "यशोदा छंद (वर्णिक • 5 वर्ण)",
    varnaCount: 5,
    matraSum: 8,
    pattern12: "12122",
    laghuGuruStr: "121 22",
    ganaFormula: "जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "5 वर्ण • 121 22",
    def: "यशोदा वर्णिक छंद में 5 वर्ण होते हैं, जिनमें प्रारंभ में जगण और अंत में दो गुरु आते हैं।",
    rule: "• वर्णिक विधान: जगण + गागा = 5 वर्ण।\n• जगण के पश्चात् दो गुरु वर्णों से समापन होता है।",
    distinction: "रति छंद (5 वर्ण • 112 12) से यशोदा का अंतर जगण व दो गुरु के क्रम से होता है।",
    example: "दया करो माँ।\nकृपा धरो माँ॥"
  },
  {
    id: "v_rati_varnik",
    name: "रति छंद (वर्णिक • 5 वर्ण)",
    varnaCount: 5,
    matraSum: 7,
    pattern12: "11212",
    laghuGuruStr: "112 12",
    ganaFormula: "सगण(ललगा) + लघु-गुरु(लगा)",
    sub: "5 वर्ण • 112 12",
    def: "रति वर्णिक छंद में 5 वर्ण होते हैं, जिनमें सगण के पश्चात् अंत में लघु-गुरु आता है।",
    rule: "• वर्णिक विधान: सगण + लगा = 5 वर्ण।\n• पाँच वर्णों में सगण व लघु-गुरु का कोमल विन्यास है।",
    distinction: "यशोदा छंद (121 22) से इसका भेद सगण व लघु-गुरु अंत से होता है।",
    example: "रति राग है।\nसुख भाग है॥"
  },
  {
    id: "v_sudhi_varnik",
    name: "सुधि छंद (वर्णिक • 4 वर्ण)",
    varnaCount: 4,
    matraSum: 6,
    pattern12: "1212",
    laghuGuruStr: "12 12",
    ganaFormula: "लघु-गुरु(लगा) × 2",
    sub: "4 वर्ण • 12 12",
    def: "सुधि वर्णिक छंद में 4 वर्णों का '12 12' (लघु-गुरु × 2) लघु संयोजन आता है।",
    rule: "• वर्णिक विधान: लगा × 2 = 4 वर्ण।\n• दो बार लघु-गुरु की सम लय बनती है।",
    distinction: "4 वर्णों के इस संक्षिप्त वर्णिक छंद में दो लघु-गुरु युग्म होते हैं।",
    example: "सुधा बहे।\nकथा कहे॥"
  }
  ,{
    id: "v_vanshastha",
    name: "वंशस्थ छंद (सम वर्णिक • 12 वर्ण)",
    varnaCount: 12,
    matraSum: 18,
    pattern12: "121221121212",
    laghuGuruStr: "जगण + तगण + जगण + रगण (१२१ २२१ १२१ २१२)",
    ganaFormula: "जगण(१२१) + तगण(२२१) + जगण(१२१) + रगण(२१२)",
    sub: "12 वर्ण • मापनी: १२१ २२१ १२१ २१२",
    def: "वंशस्थ 12 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसके प्रत्येक चरण में जगण, तगण, जगण और रगण का क्रम होता है।",
    rule: "• वर्णिक मापनी: १२१ २२१ १२१ २१२ (ज-त-ज-र = 12 वर्ण)।\n• द्रुतविलम्बित (न-भ-भ-र) व भुजंगप्रयात (य×4) से इसका भेद गण-क्रम से होता है।",
    distinction: "12 वर्णों में ज-त-ज-र क्रम केवल वंशस्थ में होता है।",
    example: "दिनान्त था थे दिननाथ डूबते,\nसधेनु आते गृह ग्वाल बाल थे।।"
  },
  {
    id: "v_totak",
    name: "तोटक छंद (सम वर्णिक • 12 वर्ण)",
    varnaCount: 12,
    matraSum: 16,
    pattern12: "112112112112",
    laghuGuruStr: "सगण × 4 (११२ ११२ ११२ ११२)",
    ganaFormula: "सगण(११२) + सगण(११२) + सगण(११२) + सगण(११२)",
    sub: "12 वर्ण • मापनी: ११२ × 4",
    def: "तोटक 12 वर्णों का प्रवाहमय सम वर्णिक छंद है जिसमें चारों गण 'सगण (लघु-लघु-गुरु = ११२)' होते हैं।",
    rule: "• वर्णिक मापनी: ११२ ११२ ११२ ११२ (सगण × 4 = 12 वर्ण)।",
    distinction: "चारों सगणों की एकसमान गति इसे भुजंगप्रयात (१२२ × 4) से अलग करती है।",
    example: "जय राम रमा रमणं शमनं,\nभव ताप भयाकुल पाहि जनम्।।"
  },
  {
    id: "v_shardulvikridit",
    name: "शार्दूलविक्रीडित छंद (सम वर्णिक • 19 वर्ण)",
    varnaCount: 19,
    matraSum: 30,
    pattern12: "2221121211122212212",
    laghuGuruStr: "म-स-ज-स-त-त-ग (२२२ ११२ १२१ ११२ २२१ २२१ २)",
    ganaFormula: "मगण(२२२) + सगण(११२) + जगण(१२१) + सगण(११२) + तगण(२२१) + तगण(२२१) + गुरु(२)",
    sub: "19 वर्ण • 12 व 7 पर यति • म-स-ज-स-त-त-ग",
    def: "शार्दूलविक्रीडित संस्कृत व हिंदी का अत्यंत ओजस्वी और भव्य 19 वर्णों वाला सम वर्णिक छंद है, जिसमें 12 और 7 वर्णों पर यति होती है।",
    rule: "• वर्णिक मापनी: २२२ ११२ १२१ ११२ २२१ २२१ २ (19 वर्ण, 12+7 यति)।",
    distinction: "19 वर्णों की भव्य चाल और म-स-ज-स-त-त-ग गण-क्रम इसकी विशिष्ट पहचान है।",
    example: "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता,\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना।।"
  },
  {
    id: "v_sragdhara",
    name: "स्रग्धरा छंद (सम वर्णिक • 21 वर्ण)",
    varnaCount: 21,
    matraSum: 33,
    pattern12: "222212211111122122122",
    laghuGuruStr: "म-र-भ-न-य-य-य (7-7-7 पर यति)",
    ganaFormula: "मगण(२२२) + रगण(२१२) + भगण(२११) + नगण(१११) + यगण(१२२) × 3",
    sub: "21 वर्ण • 7 + 7 + 7 पर यति • म-र-भ-न-य-य-य",
    def: "स्रग्धरा 21 वर्णों का राजसी सम वर्णिक छंद है जिसमें सात-सात वर्णों पर तीन यतियाँ (7+7+7) और म-र-भ-न-य-य-य गण-क्रम होता है।",
    rule: "• वर्णिक मापनी: २२२ २१२ २११ १११ १२२ १२२ १२२ (21 वर्ण, 7+7+7 यति)।",
    distinction: "21 वर्णों में 7-7-7 की त्रि-यति और अंत में तीन यगण इसे अद्वितीय बनाते हैं।",
    example: "या सृष्टिः स्रष्टुराद्या वहति विधिहुतं या हविर्या च होत्री।\nये द्वे कालं विधत्तः श्रुतिविषयगुणा या स्थिता व्याप्य विश्वम्॥"
  },
  {
    id: "v_harini",
    name: "हरिणी छंद (सम वर्णिक • 17 वर्ण)",
    varnaCount: 17,
    matraSum: 25,
    pattern12: "11111222221211212",
    laghuGuruStr: "न-स-म-र-स-ल-ग (6 + 4 + 7 पर यति)",
    ganaFormula: "नगण(१११) + सगण(११२) + मगण(२२२) + रगण(२१२) + सगण(११२) + लघु(१) + गुरु(२)",
    sub: "17 वर्ण • 6 + 4 + 7 पर यति",
    def: "हरिणी 17 वर्णों का सम वर्णिक छंद है जिसमें 6, 4 और 7 वर्णों पर यति होती है।",
    rule: "• वर्णिक मापनी: १११ ११२ २२२ २१२ ११२ १ २ (17 वर्ण, 6+4+7 यति)।",
    distinction: "17 वर्णों के मन्दाक्रान्ता (4+6+7) और शिखरिणी (6+11) से इसका भेद यति व गण-क्रम से होता है।",
    example: "नवल जलदा छाया देती, सुधा बरसा रही।\nमधुर मुरली तानें गाती, व्यथा हरती रही॥"
  },
  {
    id: "v_prithvi",
    name: "पृथ्वी छंद (सम वर्णिक • 17 वर्ण)",
    varnaCount: 17,
    matraSum: 24,
    pattern12: "12111212111212212",
    laghuGuruStr: "ज-स-ज-स-य-ल-ग (8 + 9 पर यति)",
    ganaFormula: "जगण(१२१) + सगण(११२) + जगण(१२१) + सगण(११२) + यगण(१२२) + लघु(१) + गुरु(२)",
    sub: "17 वर्ण • 8 + 9 पर यति • ज-स-ज-स-य-ल-ग",
    def: "पृथ्वी 17 वर्णों का सम वर्णिक छंद है जिसके प्रत्येक चरण में ज-स-ज-स-य-ल-ग गण-क्रम तथा 8 व 9 वर्णों पर यति होती है।",
    rule: "• वर्णिक मापनी: १२१ ११२ १२१ ११२ १२२ १ २ (17 वर्ण, 8+9 यति)।",
    distinction: "17 वर्णों में 8+9 की यति और ज-स-ज-स-य-ल-ग गण इसे अन्य 17-वर्णी छंदों से भिन्न बनाते हैं।",
    example: "सुधा मधुर बोल लो, नयन प्रेम से खोल लो।\nसदा सरल भाव से, हृदय सत्य से तोल लो॥"
  }
];

function buildVarnikCatalogItem(item) {
  return {
    id: item.id,
    name: item.name,
    sub: item.sub,
    def: item.def + "\n• गण-विधान: " + item.ganaFormula + "\n• सूक्ष्म अंतर: " + item.distinction,
    rule: "• लगावली: " + item.laghuGuruStr + "\n• गण-क्रम: " + item.ganaFormula + "\n• कुल वर्ण: " + item.varnaCount,
    workLabel: "शास्त्रीय वर्णिक उदाहरण (" + item.varnaCount + " वर्ण • " + item.laghuGuruStr + ")",
    workText: item.example,
    moreEx: [item.example]
  };
}

var VARNIK_CHHAND_DATA = [
  { id: "v_savaiya_matt", name: "मत्तगयंद सवैया (वर्णिक • 23 वर्ण)", sub: "7 भगण (भानस) + 1 गुरु-गुरु (गागा) = 23 वर्ण", def: "मत्तगयंद सवैया में सात भगण (भानस × 7) और अंत में दो गुरु (गागा) आते हैं (कुल 23 वर्ण)।\n• सूक्ष्म अंतर: मदिरा सवैया (22 वर्ण, अंत में 1 गुरु) और चकोर सवैया (23 वर्ण, अंत में गाल) से इसका भेद अंतिम वर्ण-विधान से होता है।", rule: "• कुल वर्ण: 23 प्रति चरण।\n• गण सूत्र: भगण(भानस) × 7 + गुरु-गुरु(गागा)।", workLabel: "गण-वर्ण उदाहरण (23 वर्ण)", workText: "या लकुटी अरु कामरिया पर, राज तिहुँ पुर को तजि डारौं।\nभगण × 7 + गुरु-गुरु = 23 वर्ण", moreEx: ["धूरि भरे अति सोहत स्यामजू, तैसी बनी सिर सुंदर चोटी।"] },
  { id: "v_kavitta", name: "मनहरण कवित्त / घनाक्षरी (वर्णिक • 31 वर्ण)", sub: "16 व 15 वर्ण पर यति • अंत में गुरु", def: "मनहरण कवित्त (घनाक्षरी) में प्रत्येक चरण में 31 वर्ण होते हैं और 16 तथा 15 वर्णों पर यति होती है। चरणांत में प्रायः गुरु वर्ण आता है।", rule: "• कुल वर्ण: 31 प्रति चरण (16 + 15 पर यति)।\n• प्रायः चरणांत गुरु होता है।", workLabel: "वर्ण-यति उदाहरण (31 वर्ण)", workText: "प्यारी गोपिका के संग खेलत हैं रास रंग, मुरली की मधुर तान सुनावत हैं।\n16 वर्ण + 15 वर्ण = 31 वर्ण", moreEx: ["किसको पुकारे यहाँ रोकर अरण्य बीच, चोहे जो करो शरण्य तिहारे हैं।"] },
  { id: "v_vasanttilaka", name: "वसंततिलका (सम वर्णिक • 14 वर्ण)", sub: "तगण, भगण, जगण, जगण, गुरु, गुरु (14 वर्ण)", def: "वसंततिलका सम वर्णिक छंद है जिसके प्रत्येक चरण में 14 वर्ण होते हैं।", rule: "• कुल वर्ण: 14 प्रति चरण।\n• गण क्रम: तगण + भगण + जगण + जगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (14 वर्ण)", workText: "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता।\nत + भ + ज + ज + गु + गु = 14 वर्ण", moreEx: ["नान्या स्पृहा रघुपते हृदयेऽस्मदीये सत्यं वदामि च भवानखिलान्तरात्मा।"] },
  { id: "v_indravajra", name: "इंद्रवज्रा (सम वर्णिक • 11 वर्ण)", sub: "तगण, तगण, जगण, गुरु, गुरु (11 वर्ण)", def: "इंद्रवज्रा 11 वर्णों का सम वर्णिक छंद है। उपेंद्रवज्रा से इसका बारीक अंतर पहले वर्ण का है: इंद्रवज्रा गुरु (तगण) से शुरू होता है जबकि उपेंद्रवज्रा लघु (जगण) से।", rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: तगण + तगण + जगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (11 वर्ण)", workText: "स्यात् पावकः शीतलतामुपेयात्।\nत + त + ज + गु + गु = 11 वर्ण", moreEx: ["विद्या ददाति विनयं विनयाद्याति पात्रताम्।"] },
  { id: "v_upendravajra", name: "उपेंद्रवज्रा (सम वर्णिक • 11 वर्ण)", sub: "जगण, तगण, जगण, गुरु, गुरु (11 वर्ण)", def: "उपेंद्रवज्रा भी 11 वर्णों का सम वर्णिक छंद है, पर इसका आरंभ जगण से होता है। इंद्रवज्रा और उपेंद्रवज्रा के चरण मिलाने से 'उपजाति' छंद बनता है।", rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: जगण + तगण + जगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (11 वर्ण)", workText: "त्वमेव माता च पिता त्वमेव।\nज + त + ज + गु + गु = 11 वर्ण", moreEx: ["त्वमेव विद्या द्रविणं त्वमेव।"] },
  { id: "v_bhujangaprayat", name: "भुजंगप्रयात / भुजंगी (सम वर्णिक • 12 वर्ण)", sub: "4 यगण (लगागा × 4 = 12 वर्ण)", def: "भुजंगप्रयात (भुजंगी) सम वर्णिक छंद है जिसके प्रत्येक चरण में 4 यगण आते हैं (कुल 12 वर्ण)।", rule: "• कुल 12 वर्ण प्रति चरण।\n• गण क्रम: यगण (लगागा) × 4।", workLabel: "गण सूत्र उदाहरण (12 वर्ण)", workText: "नमामीशमीशान निर्वाणरूपं।\nयगण × 4 = 12 वर्ण", moreEx: ["विभुं व्यापकं ब्रह्मवेदस्वरूपम्।"] },
  { id: "v_malini", name: "मालिनी (सम वर्णिक • 15 वर्ण)", sub: "नगण, नगण, मगण, यगण, यगण (15 वर्ण • 8 व 7 पर यति)", def: "मालिनी 15 वर्णों का सम वर्णिक छंद है जिसमें 8 और 7 वर्णों पर यति होती है।", rule: "• कुल 15 वर्ण प्रति चरण (8 + 7 पर यति)।\n• गण क्रम: नगण + नगण + मगण + यगण + यगण।", workLabel: "गण सूत्र उदाहरण (15 वर्ण)", workText: "न + न + म + य + य = 15 वर्ण", moreEx: ["प्रियतम करुणा के, नेह से हैं नहाए।"] },
  { id: "v_shikharini", name: "शिखरिणी (सम वर्णिक • 17 वर्ण)", sub: "यगण, मगण, नगण, सगण, भगण, लघु, गुरु (17 वर्ण • 6 व 11 पर यति)", def: "शिखरिणी 17 वर्णों का सम वर्णिक छंद है जिसमें 6 और 11 वर्णों पर यति होती है।", rule: "• कुल 17 वर्ण प्रति चरण (6 + 11 पर यति)।\n• गण क्रम: यगण + मगण + नगण + सगण + भगण + लघु + गुरु।", workLabel: "गण सूत्र उदाहरण (17 वर्ण)", workText: "य + म + न + स + भ + ल + गु = 17 वर्ण", moreEx: ["अहो वा किं कुर्यां, कथमिह मया जीवितमिदम्।"] },
  { id: "v_mandakranta", name: "मन्दाक्रान्ता (सम वर्णिक • 17 वर्ण)", sub: "मगण, भगण, नगण, तगण, तगण, गुरु, गुरु (17 वर्ण • 4, 6, 7 पर यति)", def: "मन्दाक्रान्ता भी 17 वर्णों का छंद है, पर शिखरिणी से इसका गण-क्रम (म, भ, न, त, त, गु, गु) और यति (4, 6, 7) भिन्न होते हैं।", rule: "• कुल 17 वर्ण प्रति चरण (4, 6, 7 पर यति)।\n• गण क्रम: मगण + भगण + नगण + तगण + तगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (17 वर्ण)", workText: "म + भ + न + त + त + गु + गु = 17 वर्ण", moreEx: ["कश्चित्कान्ताविरहगुरुणा स्वाधिकारात्प्रमत्तः।"] }
].concat(VARNIK_CHHAND_CATALOG.map(buildVarnikCatalogItem));

function getChhandCatalogIndex() {
  var all = [];
  (MATRIK_CHHAND_DATA || []).forEach(function(m) {
    all.push(Object.assign({}, m, { category: "मात्रिक" }));
  });
  (VARNIK_CHHAND_DATA || []).forEach(function(v) {
    all.push(Object.assign({}, v, { category: "वर्णिक" }));
  });
  return all;
}

function getFilteredDropTapList(list) {
  if (!filterChhandId) return list;
  var matched = list.filter(function(item) { return item.id === filterChhandId; });
  return matched.length ? matched : list;
}

function openChhandInCatalog(chhandId, tabKind) {
  if (!chhandId) return;
  chhandHubTab = tabKind || (chhandId.indexOf("m_") === 0 ? "matrik" : "varnik");
  openDropTapIds[chhandId] = true;
  filterChhandId = chhandId;
  openManchSub("matra");
  renderMatraPane();
}

function clearChhandCatalogFilter() {
  filterChhandId = "";
  renderMatraPane();
}

function setChhandHubTab(subTab) {
  chhandHubTab = subTab || "ganak";
  filterChhandId = "";
  renderMatraPane();
}

function renderDropTapList(list) {
  var items = getFilteredDropTapList(list || []);
  var filterBar = filterChhandId
    ? "<div class=\"active-filter-bar show\" style=\"margin-bottom:10px;\"><span>🎯 चयनित छंद की शास्त्रीय व्याख्या व उदाहरण दिखाया जा रहा है</span><button type=\"button\" class=\"clear-filter-btn\" onclick=\"clearChhandCatalogFilter()\">सभी छंद देखें</button></div>"
    : "";
  return filterBar + items.map(function(item) {
    var isOpen = !!openDropTapIds[item.id];
    var moreHtml = (item.moreEx && item.moreEx.length)
      ? "<div style=\"margin-top:8px; font-size:12.5px; color:var(--text-muted);\"><strong>अतिरिक्त उदाहरण:</strong><div class=\"chhand-example-box\">" + esc(item.moreEx.join("\n• ")) + "</div></div>"
      : "";
    return "<div class=\"chhand-guide-card\" style=\"margin-bottom:10px;\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer;\" onclick=\"openDropTapIds[dec('" + arg(item.id) + "')]=!openDropTapIds[dec('" + arg(item.id) + "')]; renderMatraPane()\">" +
        "<div style=\"min-width:0; flex:1;\">" +
          "<div style=\"font-family:'Yatra One',serif; font-size:17px; color:var(--primary);\">" + esc(item.name) + "</div>" +
          "<div style=\"font-size:12px; color:var(--text-muted); margin-top:2px;\">" + esc(item.sub || "") + "</div>" +
        "</div>" +
        "<span class=\"mini-badge\">" + (isOpen ? "छुपाएँ ▲" : "देखें ▼") + "</span>" +
      "</div>" +
      (isOpen ? (
        "<div style=\"margin-top:12px; padding-top:10px; border-top:1px dashed var(--border); font-size:13.5px; line-height:1.7;\">" +
          "<div style=\"white-space:pre-line;\">" + esc(item.def || "") + "</div>" +
          (item.rule ? "<div style=\"margin-top:8px; background:var(--bg); padding:9px 11px; border-radius:10px; white-space:pre-line; font-size:13px;\"><strong>शास्त्रीय विधान व नियम:</strong>\n" + esc(item.rule) + "</div>" : "") +
          (item.workText ? "<div style=\"margin-top:8px;\"><strong>" + esc(item.workLabel || "उदाहरण") + ":</strong><div class=\"chhand-example-box\">" + esc(item.workText) + "</div></div>" : "") +
          moreHtml +
        "</div>"
      ) : "") +
    "</div>";
  }).join("");
}

/* ================= PROSODY ENGINE (मात्रिक: मात्रा/कल/मापनी • वर्णिक: गण/वर्ण) ================= */
function analyzeHindiWord(word) {
  var GURU_SWAR = new Set(["आ", "ई", "ऊ", "ए", "ऐ", "ओ", "औ", "अं", "अः"]);
  var GURU_MATRA = new Set(["ा", "ी", "ू", "े", "ै", "ो", "ौ", "ं", "ः", "ॄ"]);
  var ALL_SIGNS = new Set(["ा", "ि", "ी", "ु", "ू", "ृ", "ॄ", "े", "ै", "ो", "ौ", "ं", "ः", "ँ", "़", "्", "ॅ", "ॉ"]);
  var chars = Array.from(String(word || ""));
  var tokens = [];

  for (var i = 0; i < chars.length; i++) {
    var ch = chars[i];
    var code = ch.charCodeAt(0);
    if ((code >= 0x0904 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F)) {
      var txt = ch;
      var hasHalant = false;
      var hasGuru = GURU_SWAR.has(ch);
      while (i + 1 < chars.length && ALL_SIGNS.has(chars[i + 1])) {
        i++;
        var sCh = chars[i];
        txt += sCh;
        if (sCh === "्") {
          hasHalant = true;
        } else if (GURU_MATRA.has(sCh)) {
          hasGuru = true;
        }
      }
      if (hasHalant) {
        if (tokens.length > 0) {
          tokens[tokens.length - 1].text += txt;
          if (tokens[tokens.length - 1].weight === 1) {
            tokens[tokens.length - 1].weight = 2;
          }
        } else {
          tokens.push({ text: txt, weight: 0, pendingInitial: true });
        }
      } else {
        if (tokens.length > 0 && tokens[tokens.length - 1].pendingInitial) {
          tokens[tokens.length - 1].text += txt;
          tokens[tokens.length - 1].weight = hasGuru ? 2 : 1;
          delete tokens[tokens.length - 1].pendingInitial;
        } else {
          tokens.push({ text: txt, weight: hasGuru ? 2 : 1 });
        }
      }
    }
  }
  tokens.forEach(function(t) {
    if (t.pendingInitial) {
      t.weight = 1;
      delete t.pendingInitial;
    }
  });
  return tokens;
}

function analyzeHindiLine(line) {
  var rawWords = String(line || "").split(/[\s,।॥;!?"'‘’“”()\-—]+/).filter(Boolean);
  var tokens = [];
  rawWords.forEach(function(w) {
    var wTokens = analyzeHindiWord(w);
    wTokens.forEach(function(t) { tokens.push(t); });
  });
  var total = tokens.reduce(function(sum, t) { return sum + t.weight; }, 0);
  return { tokens: tokens, total: total };
}

function splitCharanMatras(line) {
  var parts = String(line || "").split(/[,।॥;]+/).map(function(s) { return s.trim(); }).filter(Boolean);
  if (parts.length >= 2) {
    return parts.map(function(p) {
      var an = analyzeHindiLine(p);
      return { text: p, total: an.total, tokens: an.tokens };
    });
  }
  var fullAn = analyzeHindiLine(line);
  return [{ text: String(line || "").trim(), total: fullAn.total, tokens: fullAn.tokens }];
}

function getLineRhymeEnding(line) {
  var cleaned = String(line || "").replace(/[।॥,.!?;:"'‘’“”\-—]+$/g, "").trim();
  if (!cleaned) return { word: "", key: "" };
  var words = cleaned.split(/\s+/);
  var lastWord = words[words.length - 1] || "";
  var toks = analyzeHindiWord(lastWord);
  var tail = toks.slice(-2).map(function(t) { return t.text; }).join("");
  return { word: lastWord, key: tail };
}

function computeVarnikGanaFormula(tokens) {
  var GANA_MAP = {
    "122": "यगण (लगागा)",
    "222": "मगण (गागागा)",
    "221": "तगण (गागाल)",
    "212": "रगण (गालगा)",
    "121": "जगण (लगाल)",
    "211": "भगण (भानस)",
    "111": "नगण (ललल)",
    "112": "सगण (ललगा)"
  };
  var wStr = tokens.map(function(t) { return String(t.weight); }).join("");
  var ganas = [];
  for (var i = 0; i + 3 <= wStr.length; i += 3) {
    var trip = wStr.slice(i, i + 3);
    ganas.push(GANA_MAP[trip] || trip);
  }
  var rem = wStr.slice(Math.floor(wStr.length / 3) * 3);
  if (rem) {
    ganas.push(rem.split("").map(function(c) { return c === "2" ? "गुरु (गा)" : "लघु (ल)"; }).join(" + "));
  }
  return { count: tokens.length, wStr: wStr, ganaStr: ganas.join(" • ") };
}

function detectVarnikChhandMatch(lineStats) {
  if (!lineStats || !lineStats.length) return null;
  var first = lineStats[0];
  var vCount = first.tokens.length;
  var sameVarna = lineStats.every(function(st) { return Math.abs(st.tokens.length - vCount) <= 1; });
  if (!sameVarna) return null;
  var w = first.tokens.map(function(t) { return String(t.weight); }).join("");

  for (var i = 0; i < VARNIK_CHHAND_CATALOG.length; i++) {
    var cat = VARNIK_CHHAND_CATALOG[i];
    if (cat.pattern12 === w) {
      return {
        id: cat.id,
        category: "varnik",
        name: cat.name,
        status: cat.sub,
        reason: cat.def + "\n• गण-क्रम: " + cat.ganaFormula,
        distinction: cat.distinction
      };
    }
  }

  // मुक्त वर्णिक (घनाक्षरी / कवित्त) — गण-क्रम नहीं, केवल वर्ण-संख्या (31/32/33) व पदांत देखा जाता है
  if (vCount === 31 && lineStats.every(function(st) { return st.tokens.length === 31 && st.tokens[30].weight === 2; })) {
    return {
      id: "v_manharan_kavitt",
      category: "varnik",
      name: "मनहरण कवित्त / घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)",
      status: "31 वर्ण • 16+15 यति • अंत गुरु (गा)",
      reason: "प्रत्येक चरण में ठीक 31 वर्ण (16 व 15 पर यति) तथा अंतिम वर्ण गुरु (गा) है।",
      distinction: "मनहरण कवित्त मुक्त वर्णिक छंद है जिसमें गण-क्रम के बजाय वर्ण-संख्या व यति प्रमुख है।"
    };
  }
  if (vCount === 32 && lineStats.every(function(st) { return st.tokens.length === 32 && st.lastTwoW === "21"; })) {
    return {
      id: "v_manharan_kavitt",
      category: "varnik",
      name: "रूप घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      status: "32 वर्ण • 16+16 यति • अंत गुरु-लघु (गा ल)",
      reason: "प्रत्येक चरण में 32 वर्ण (16+16 यति) तथा अंत में गुरु-लघु (२ १) है।",
      distinction: "मनहरण (31 वर्ण) से 1 वर्ण अधिक और अंत में गुरु-लघु।"
    };
  }
  if (vCount === 33 && lineStats.every(function(st) { return st.tokens.length === 33; })) {
    return {
      id: "v_manharan_kavitt",
      category: "varnik",
      name: "देव घनाक्षरी (मुक्त वर्णिक • 33 वर्ण)",
      status: "33 वर्ण • 8+8+8+9 यति • अंत तीन लघु",
      reason: "प्रत्येक चरण में 33 वर्ण हैं।",
      distinction: "घनाक्षरी का 33-वर्णी रूप।"
    };
  }
  // अन्य वर्णवृत्त छंदों में केवल सटीक गण-क्रम (pattern12) मिलने पर ही पहचान होगी — वर्ण-संख्या से अनुमान नहीं!
  return null;
}

function detectChhandFromLines(linesArr) {
  if (!linesArr || !linesArr.length) {
    return {
      id: "",
      category: "matrik",
      statusLabel: "प्रतीक्षा",
      name: "पंक्ति लिखें",
      reason: "मात्रिक छंदों में मात्रा/कल/मापनी और वर्णिक छंदों में वर्ण/गण-क्रम की जाँच हेतु ऊपर पंक्तियाँ लिखें।",
      caution: "दोहा, सोरठा, बरवै, उल्लाला आदि में चरणों के बीच अल्पविराम (,) लगाने से चरण-वार सटीक जाँच होती है।"
    };
  }

  var lineStats = linesArr.map(function(ln) {
    var an = analyzeHindiLine(ln);
    var chObjs = splitCharanMatras(ln);
    var chTotals = chObjs.map(function(c) { return c.total; });
    var lastTwoW = an.tokens.slice(-2).map(function(t) { return t.weight; }).join("");
    return { text: ln, total: an.total, tokens: an.tokens, charanObjs: chObjs, charans: chTotals, lastTwoW: lastTwoW };
  });

  var isDohaDal = function(st) { return st.charans.length === 2 && st.charans[0] === 13 && st.charans[1] === 11; };
  var isSorathaDal = function(st) { return st.charans.length === 2 && st.charans[0] === 11 && st.charans[1] === 13; };
  var isBarvaiDal = function(st) { return st.charans.length === 2 && st.charans[0] === 12 && st.charans[1] === 7; };
  var isUllalaDal = function(st) { return st.charans.length === 2 && st.charans[0] === 15 && st.charans[1] === 13; };

  if (linesArr.length === 6) {
    var firstTwoDoha = lineStats.slice(0, 2).every(isDohaDal);
    var lastFour24 = lineStats.slice(2, 6).every(function(st) { return st.total === 24; });
    if (firstTwoDoha && lastFour24) {
      return {
        id: "m_kundaliya",
        category: "matrik",
        statusLabel: "6 चरण • दोहा + रोला",
        name: "कुण्डलिया छंद (विषम संयुक्त मात्रिक)",
        reason: "प्रारंभ के 2 दल दोहा (13+11) और अंतिम 4 पंक्तियाँ रोला (24 मात्रा) के विधान में हैं।",
        caution: "कुण्डलिया में जिस शब्द से छंद शुरू होता है, उसी शब्द से समापन और दूसरे चरण की तीसरे चरण में पुनरावृत्ति आवश्यक है।"
      };
    }
    var firstFour24 = lineStats.slice(0, 4).every(function(st) { return st.total === 24; });
    var lastTwo28 = lineStats.slice(4, 6).every(function(st) { return st.total === 28 || isUllalaDal(st); });
    if (firstFour24 && lastTwo28) {
      return {
        id: "m_chhappay",
        category: "matrik",
        statusLabel: "6 चरण • रोला + उल्लाला",
        name: "छप्पय छंद (विषम संयुक्त मात्रिक)",
        reason: "प्रारंभ की 4 पंक्तियाँ रोला (24 मात्रा) तथा अंतिम 2 पंक्तियाँ उल्लाला (28 मात्रा) के विधान में हैं।",
        caution: "चरणांत की लय और यति का मिलान अवश्य देखें।"
      };
    }
  }

  if (lineStats.every(isDohaDal)) {
    return {
      id: "m_doha",
      category: "matrik",
      statusLabel: linesArr.length >= 2 ? "पूर्ण दोहा (13 + 11)" : "दोहा दल (13 + 11)",
      name: "दोहा छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 13 और सम चरण में 11 मात्राएँ (कुल 24 मात्रा प्रति दल) पूर्णतः शुद्ध हैं।",
      caution: "दोहा के सम चरण के अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २) तथा समतुकांतता (तुक) का ध्यान रखें।"
    };
  }
  if (lineStats.every(isSorathaDal)) {
    return {
      id: "m_soratha",
      category: "matrik",
      statusLabel: linesArr.length >= 2 ? "पूर्ण सोरठा (11 + 13)" : "सोरठा दल (11 + 13)",
      name: "सोरठा छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 11 और सम चरण में 13 मात्राएँ (कुल 24 मात्रा प्रति दल) पूर्णतः शुद्ध हैं।",
      caution: "सोरठा में प्रायः विषम चरणों (11 मात्रा वाले भाग) के अंत में तुक मिलती है।"
    };
  }
  if (lineStats.every(isBarvaiDal)) {
    return {
      id: "m_barvai",
      category: "matrik",
      statusLabel: "बरवै विधान (12 + 7)",
      name: "बरवै छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 12 और सम चरण में 7 मात्राएँ (कुल 19 मात्रा) पूर्णतः शुद्ध हैं।",
      caution: "सम चरण के अंत में प्रायः जगण (१ २ १) की लय आती है।"
    };
  }
  if (lineStats.every(isUllalaDal)) {
    return {
      id: "m_ullala",
      category: "matrik",
      statusLabel: "उल्लाला विधान (15 + 13)",
      name: "उल्लाला छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 15 और सम चरण में 13 मात्राएँ (कुल 28 मात्रा) प्राप्त हुई हैं।",
      caution: "चरणांत की लय और तुक का मिलान अवश्य देखें।"
    };
  }

  var varnikMatch = detectVarnikChhandMatch(lineStats);
  if (varnikMatch) {
    return {
      id: varnikMatch.id,
      category: "varnik",
      statusLabel: varnikMatch.status,
      name: varnikMatch.name,
      reason: varnikMatch.reason,
      caution: "वर्णिक छंद में मात्राओं की गणना नहीं होती; वर्णों की संख्या व गण-क्रम (यमाताराजभानसलगा) देखा जाता है।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 15; })) {
    var all15GuruLaghu = lineStats.every(function(st) { return st.lastTwoW === "21"; });
    if (all15GuruLaghu) {
      return {
        id: "m_chaupai_hindi",
        category: "matrik",
        statusLabel: "15 मात्रा • अंत में गुरु-लघु (२ १)",
        name: "हिंदी चौपाई (15 मात्रा सम मात्रिक)",
        reason: "प्रत्येक चरण में 15 मात्राएँ हैं और अंत में गुरु-लघु (२ १) का विधान है।",
        caution: "चौपाई (16 मात्रा) व हिंदी चौपाई (15 मात्रा) के मात्रा-भेद का ध्यान रखें।"
      };
    }
    return {
      id: "m_chaupai_hindi",
      category: "matrik",
      statusLabel: "15 मात्रा प्रति चरण",
      name: "15 मात्रिक छंद विधान",
      reason: "प्रत्येक चरण में ठीक 15 मात्राएँ प्राप्त हुई हैं।",
      caution: "तुकांतता और लय का मिलान स्वयं भी अवश्य जाँचें।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 16; })) {
    var all16GuruGuru = lineStats.every(function(st) { return st.lastTwoW === "22"; });
    var all16GuruLaghu = lineStats.every(function(st) { return st.lastTwoW === "21"; });
    var all16LaghuGuru = lineStats.every(function(st) { return st.lastTwoW === "12"; });
    var chName16 = "चौपाई छंद (सम मात्रिक)";
    var chStatus16 = "16 मात्रा प्रति चरण";
    var chReason16 = "प्रत्येक चरण में ठीक 16-16 मात्राएँ हैं।";
    var chCaution16 = "चौपाई के प्रत्येक चरण में 16 मात्राएँ होती हैं और चरणांत में जगण (१ २ १) या तगण (२ २ १) से बचने का विधान माना जाता है।";
    if (all16GuruGuru) {
      chName16 = "16 मात्रिक छंद (अंत में दो गुरु • २ २)";
      chStatus16 = "16 मात्रा • अंत में दो गुरु (२ २)";
      chReason16 = "प्रत्येक चरण में 16 मात्राएँ हैं तथा चरणांत में दो गुरु (२ २) प्राप्त हुए हैं।";
      chCaution16 = "चरणांत की मापनी/लय और तुक का मिलान अवश्य देखें।";
    } else if (all16GuruLaghu || all16LaghuGuru) {
      chName16 = "चौपाई छंद (16 मात्रा सम मात्रिक)";
      chStatus16 = "16 मात्रा • संतुलित चरणांत";
      chReason16 = "प्रत्येक चरण में ठीक 16-16 मात्राएँ और चरणांत में संतुलित लघु-गुरु क्रम है।";
      chCaution16 = "दो-दो चरणों में तुक का मिलान अवश्य देखें।";
    }
    return { id: "m_chaupai", category: "matrik", statusLabel: chStatus16, name: chName16, reason: chReason16, caution: chCaution16 };
  }

  if (lineStats.every(function(st) { return st.total === 24; })) {
    var has11_13 = lineStats.every(function(st) { return st.charans.length === 2 && st.charans[0] === 11 && st.charans[1] === 13; });
    if (has11_13) {
      return {
        id: "m_rola",
        category: "matrik",
        statusLabel: "24 मात्रा • 11 + 13 यति",
        name: "रोला छंद (सम मात्रिक)",
        reason: "प्रत्येक पंक्ति में 11 और 13 मात्राओं पर यति के साथ कुल 24 मात्राएँ हैं।",
        caution: "रोला में दो-दो पंक्तियों की तुक मिलना आवश्यक है।"
      };
    }
    return {
      id: "m_rola",
      category: "matrik",
      statusLabel: "24 मात्रा संरचना",
      name: "दोहा / रोला (24 मात्रिक संरचना)",
      reason: "प्रत्येक पंक्ति में कुल 24 मात्राएँ हैं। यदि 13+11 पर विराम है तो दोहा-दल, और 11+13 पर यति है तो रोला है।",
      caution: "यति या चरण-विभाजन स्पष्ट करने के लिए अल्पविराम (,) का प्रयोग करें।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 26; })) {
    var all26LaghuGuru = lineStats.every(function(st) { return st.lastTwoW === "12"; });
    return {
      id: "m_gitika",
      category: "matrik",
      statusLabel: all26LaghuGuru ? "26 मात्रा • गीतिका विधान" : "26 मात्रा संरचना",
      name: all26LaghuGuru ? "गीतिका छंद (सम मात्रिक)" : "गीतिका / उल्लाला (26 मात्रा संरचना)",
      reason: "प्रत्येक चरण में कुल 26 मात्राएँ प्राप्त हुई हैं" + (all26LaghuGuru ? " और अंत में लघु-गुरु (१ २) है।" : "।"),
      caution: "गीतिका में 14 और 12 मात्राओं पर यति तथा अंत में लघु-गुरु (१ २) की लय देखी जाती है।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 27; })) {
    return {
      id: "m_sargitika",
      category: "matrik",
      statusLabel: "27 मात्रा • सार विधान",
      name: "सार छंद (सम मात्रिक • 27 मात्रा)",
      reason: "प्रत्येक चरण में 27 मात्राएँ प्राप्त हुई हैं (16 + 11 पर यति का विधान)।",
      caution: "सार छंद के चरणांत में प्रायः गुरु-लघु (२ १) की लय आती है।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 28; })) {
    var all28LaghuGuru = lineStats.every(function(st) { return st.lastTwoW === "12"; });
    return {
      id: "m_harigitika",
      category: "matrik",
      statusLabel: all28LaghuGuru ? "28 मात्रा • हरिगीतिका विधान" : "28 मात्रा संरचना",
      name: all28LaghuGuru ? "हरिगीतिका छंद (सम मात्रिक)" : "हरिगीतिका / उल्लाला (28 मात्रा संरचना)",
      reason: "प्रत्येक पंक्ति में कुल 28 मात्राएँ प्राप्त हुई हैं" + (all28LaghuGuru ? " और अंत में लघु-गुरु (१ २) है।" : "।"),
      caution: "हरिगीतिका में 16+12 पर यति (अंत में लघु-गुरु) और उल्लाला में 15+13 का विधान होता है।"
    };
  }

  var nearestId = getSuggestedTargetChhand(lineStats);
  var labelMap = {
    doha: "संभावित छंद: दोहा (13 + 11) — मात्रा अंतर",
    soratha: "संभावित छंद: सोरठा (11 + 13) — मात्रा अंतर",
    chaupai: "संभावित छंद: चौपाई (16 मात्रा) — मात्रा अंतर",
    rola: "संभावित छंद: रोला (24 मात्रा) — मात्रा अंतर",
    gitika: "संभावित छंद: गीतिका (26 मात्रा) — मात्रा अंतर",
    harigitika: "संभावित छंद: हरिगीतिका (28 मात्रा) — मात्रा अंतर",
    barvai: "संभावित छंद: बरवै (12 + 7) — मात्रा अंतर"
  };

  return {
    id: "",
    category: "matrik",
    statusLabel: "मात्रा सुधार अपेक्षित",
    name: labelMap[nearestId] || "मात्रिक / वर्णिक काव्य पंक्तियाँ (जाँच पूर्ण)",
    reason: "दी गई पंक्तियों की मात्राएँ या चरण-विभाजन किसी एक मानक छंद से पूर्णतः मेल नहीं खा रहे। नीचे ‘रचना में त्रुटि व सुधार सुझाव’ में सटीक विवरण देखें।",
    caution: "मात्रिक छंद में मात्राएँ/कल/मापनी और वर्णिक छंद में वर्ण व गण-क्रम नीचे दिया गया है।"
  };
}

function getSuggestedTargetChhand(lineStats) {
  var targetId = (typeof state !== "undefined" && state.matraTargetChhand) ? state.matraTargetChhand : "auto";
  if (targetId && targetId !== "auto") return targetId;
  if (!lineStats || !lineStats.length) return "";
  var avg = lineStats.reduce(function(s, x) { return s + x.total; }, 0) / lineStats.length;
  var commaLines = lineStats.filter(function(x) { return x.charans.length === 2; });
  if (commaLines.length > 0 && Math.abs(avg - 24) <= 4) {
    var avgC1 = commaLines.reduce(function(s, x) { return s + x.charans[0]; }, 0) / commaLines.length;
    return (avgC1 <= 11.8) ? "soratha" : "doha";
  }
  if (Math.abs(avg - 16) <= 3) return "chaupai";
  if (Math.abs(avg - 24) <= 3) return "rola";
  if (Math.abs(avg - 26) <= 3) return "gitika";
  if (Math.abs(avg - 28) <= 3) return "harigitika";
  if (commaLines.length > 0 && Math.abs(avg - 19) <= 3) return "barvai";
  return "";
}

function buildChhandImprovementSuggestions(linesArr) {
  if (!linesArr || !linesArr.length) return [];
  var tips = [];

  var lineStats = linesArr.map(function(ln) {
    var an = analyzeHindiLine(ln);
    var chObjs = splitCharanMatras(ln);
    var ch = chObjs.map(function(c) { return c.total; });
    return { text: ln, total: an.total, tokens: an.tokens, charanObjs: chObjs, charans: ch };
  });

  var targetId = getSuggestedTargetChhand(lineStats);

  lineStats.forEach(function(st, idx) {
    var pNo = idx + 1;
    var lastThree = st.tokens.slice(-3).map(function(t) { return t.weight; }).join("");

    if (targetId === "doha") {
      if (st.charans.length < 2) {
        tips.push("पंक्ति " + pNo + ": दोहा के विषम (13 मात्रा) व सम (11 मात्रा) चरण स्पष्ट करने हेतु बीच में अल्पविराम (,) लगाएँ।");
      } else {
        var d1 = st.charans[0] - 13;
        var d2 = st.charans[1] - 11;
        if (d1 !== 0) {
          tips.push("पंक्ति " + pNo + " — प्रथम चरण (“" + st.charanObjs[0].text + "”): दोहा में 13 मात्राएँ होनी चाहिए, अभी " + st.charans[0] + " हैं (" + (d1 > 0 ? (d1 + " मात्रा कम करें") : (Math.abs(d1) + " मात्रा बढ़ाएँ")) + ")।");
        }
        if (d2 !== 0) {
          tips.push("पंक्ति " + pNo + " — द्वितीय चरण (“" + st.charanObjs[1].text + "”): दोहा में 11 मात्राएँ होनी चाहिए, अभी " + st.charans[1] + " हैं (" + (d2 > 0 ? (d2 + " मात्रा कम करें") : (Math.abs(d2) + " मात्रा बढ़ाएँ")) + ")।");
        }
      }
    } else if (targetId === "soratha") {
      if (st.charans.length < 2) {
        tips.push("पंक्ति " + pNo + ": सोरठा में प्रथम (11 मात्रा) व द्वितीय (13 मात्रा) चरण अलग करने हेतु अल्पविराम (,) लगाएँ।");
      } else {
        var s1 = st.charans[0] - 11;
        var s2 = st.charans[1] - 13;
        if (s1 !== 0) tips.push("पंक्ति " + pNo + " — प्रथम चरण (“" + st.charanObjs[0].text + "”): सोरठा में 11 मात्राएँ होनी चाहिए, अभी " + st.charans[0] + " हैं (" + (s1 > 0 ? (s1 + " मात्रा कम करें") : (Math.abs(s1) + " मात्रा बढ़ाएँ")) + ")।");
        if (s2 !== 0) tips.push("पंक्ति " + pNo + " — द्वितीय चरण (“" + st.charanObjs[1].text + "”): सोरठा में 13 मात्राएँ होनी चाहिए, अभी " + st.charans[1] + " हैं (" + (s2 > 0 ? (s2 + " मात्रा कम करें") : (Math.abs(s2) + " मात्रा बढ़ाएँ")) + ")।");
      }
    } else if (targetId === "chaupai") {
      var diffC = st.total - 16;
      if (diffC !== 0) {
        tips.push("पंक्ति " + pNo + ": चौपाई के प्रत्येक चरण में 16 मात्राएँ होनी चाहिए, अभी " + st.total + " हैं (" + (diffC > 0 ? (diffC + " मात्रा कम करें") : (Math.abs(diffC) + " मात्रा बढ़ाएँ")) + ")।");
      }
      if (lastThree === "121" || lastThree === "221") {
        tips.push("पंक्ति " + pNo + ": चौपाई के चरणांत में जगण (१ २ १) या तगण (२ २ १) आने से लय में खटक आ सकती है; अंत में गुरु या सम-लय रखें।");
      }
    } else if (targetId === "rola") {
      var diffR = st.total - 24;
      if (diffR !== 0) tips.push("पंक्ति " + pNo + ": रोला में कुल 24 मात्राएँ (11 + 13 पर यति) होनी चाहिए, अभी " + st.total + " हैं (" + (diffR > 0 ? (diffR + " मात्रा कम करें") : (Math.abs(diffR) + " मात्रा बढ़ाएँ")) + ")।");
    } else if (targetId === "gitika") {
      var diffG = st.total - 26;
      if (diffG !== 0) tips.push("पंक्ति " + pNo + ": गीतिका में कुल 26 मात्राएँ (14 + 12 पर यति) होनी चाहिए, अभी " + st.total + " हैं (" + (diffG > 0 ? (diffG + " मात्रा कम करें") : (Math.abs(diffG) + " मात्रा बढ़ाएँ")) + ")।");
    } else if (targetId === "harigitika") {
      var diffH = st.total - 28;
      if (diffH !== 0) tips.push("पंक्ति " + pNo + ": हरिगीतिका में कुल 28 मात्राएँ (16 + 12 पर यति) होनी चाहिए, अभी " + st.total + " हैं (" + (diffH > 0 ? (diffH + " मात्रा कम करें") : (Math.abs(diffH) + " मात्रा बढ़ाएँ")) + ")।");
    } else if (targetId === "barvai") {
      if (st.charans.length < 2) {
        tips.push("पंक्ति " + pNo + ": बरवै में 12 + 7 मात्राओं के बीच अल्पविराम (,) लगाएँ।");
      } else {
        if (st.charans[0] !== 12) tips.push("पंक्ति " + pNo + " — प्रथम चरण: बरवै में 12 मात्राएँ होनी चाहिए, अभी " + st.charans[0] + " हैं।");
        if (st.charans[1] !== 7) tips.push("पंक्ति " + pNo + " — द्वितीय चरण: बरवै में 7 मात्राएँ होनी चाहिए, अभी " + st.charans[1] + " हैं।");
      }
    }
  });

  for (var k = 0; k + 1 < linesArr.length; k += 2) {
    var r1 = getLineRhymeEnding(linesArr[k]);
    var r2 = getLineRhymeEnding(linesArr[k + 1]);
    if (r1.word && r2.word) {
      if (window.KC_AROOZ_API && typeof window.KC_AROOZ_API.compareQafiya === "function") {
        var cmpLeg = window.KC_AROOZ_API.compareQafiya(r1.word, r2.word, { isUrdu: false });
        if (!cmpLeg.ok) {
          tips.push("तुक (अंत्यानुप्रास) जाँच: पंक्ति " + (k + 1) + " (“" + r1.word + "”) व पंक्ति " + (k + 2) + " (“" + r2.word + "”) — " + cmpLeg.reason + "।");
        }
      } else if (r1.key && r2.key && r1.word.slice(-1) !== r2.word.slice(-1)) {
        tips.push("तुक (अंत्यानुप्रास) जाँच: पंक्ति " + (k + 1) + " (“" + r1.word + "”) और पंक्ति " + (k + 2) + " (“" + r2.word + "”) के अंतिम वर्ण में तुक नहीं मिल रही।");
      }
    }
  }

  return tips;
}

function updateMatraResultsOnly() {
  var resBox = document.getElementById("matra-results-container");
  if (!resBox) return;
  var linesArr = (state.matraInput || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean);
  var det = detectChhandFromLines(linesArr);
  var isVarnikMode = (det.category === "varnik");
  var suggestions = isVarnikMode ? [] : buildChhandImprovementSuggestions(linesArr);

  var linesHtml = linesArr.map(function(l, idx) {
    var an = analyzeHindiLine(l);
    var charans = splitCharanMatras(l).map(function(c) { return c.total; });
    var cStr = charans.length > 1 ? (" (" + charans.join(" + ") + ")") : "";
    var varnikInfo = computeVarnikGanaFormula(an.tokens);
    var lagStr = an.tokens.map(function(t) { return t.weight === 2 ? "गा" : "ल"; }).join(" ");
    var detBtnHtml = det.id
      ? "<button type=\"button\" class=\"sm-btn\" style=\"margin-top:6px; border-color:var(--gold);\" onclick=\"openChhandInCatalog(dec('" + arg(det.id) + "'), '" + (isVarnikMode ? "varnik" : "matrik") + "')\">📖 इस छंद का पूर्ण विधान व उदाहरण देखें →</button>"
      : "";

    if (isVarnikMode) {
      // वर्णिक छंद: मात्राएँ नहीं गिनी जातीं; केवल वर्ण संख्या, लघु/गुरु चिह्न (ल / गा) और गण-क्रम दिखता है
      return "<div class=\"matra-line-box\">" +
        "<div class=\"matra-meta-row\"><span class=\"mini-badge\">पंक्ति " + (idx + 1) + " • कुल " + varnikInfo.count + " वर्ण (वर्णिक विधान)</span><span style=\"font-size:11.5px; color:var(--text-muted);\">ल = लघु • गा = गुरु (गण हेतु)</span></div>" +
        "<div class=\"syllable-wrap\">" + an.tokens.map(function(t) {
          return "<div class=\"syl-chip\"><span class=\"syl-wt " + (t.weight === 2 ? "guru" : "") + "\">" + (t.weight === 2 ? "गा" : "ल") + "</span><span class=\"syl-ch\">" + esc(t.text) + "</span></div>";
        }).join("") + "</div>" +
        "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:5px; border-top:1px dashed var(--border); padding-top:4px;\">📐 <strong>लगावली क्रम:</strong> " + esc(lagStr) + "</div>" +
        "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:3px;\">🔤 <strong>गण-प्रयोग (यमाताराजभानसलगा):</strong> " + esc(varnikInfo.ganaStr) + "</div>" +
        detBtnHtml +
      "</div>";
    }

    // मात्रिक छंद: मात्रागणक (लघु=१, गुरु=२), मापनी/यति/चरण व कल/मात्रा योग
    return "<div class=\"matra-line-box\">" +
      "<div class=\"matra-meta-row\"><span class=\"mini-badge\">पंक्ति " + (idx + 1) + " • कुल " + an.total + " मात्राएँ (कल)" + esc(cStr) + "</span><span style=\"font-size:11.5px; color:var(--text-muted);\">लघु = १ • गुरु = २</span></div>" +
      "<div class=\"syllable-wrap\">" + an.tokens.map(function(t) {
        return "<div class=\"syl-chip\"><span class=\"syl-wt " + (t.weight === 2 ? "guru" : "") + "\">" + (t.weight === 2 ? "२" : "१") + "</span><span class=\"syl-ch\">" + esc(t.text) + "</span></div>";
      }).join("") + "</div>" +
      "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:5px; border-top:1px dashed var(--border); padding-top:4px;\">⚖️ <strong>मात्रागणक योग:</strong> " + an.total + " मात्राएँ" + (charans.length > 1 ? (" • चरण-मापनी: " + esc(charans.join(" + "))) : "") + "</div>" +
      detBtnHtml +
    "</div>";
  }).join("");

  var sugHtml = suggestions.length
    ? ("<div class=\"chhand-guide-card\" style=\"border-color:var(--gold); background:var(--gold-soft);\">" +
        "<div style=\"font-weight:700; font-size:13.5px; color:var(--primary); margin-bottom:6px;\">💡 रचना में त्रुटि व सुधार सुझाव (छंद अभ्यास हेतु):</div>" +
        "<ul style=\"margin:0; padding-left:18px; font-size:13px; line-height:1.65; color:var(--text);\">" +
          suggestions.map(function(tip) { return "<li style=\"margin-bottom:4px;\">" + esc(tip) + "</li>"; }).join("") +
        "</ul>" +
      "</div>")
    : (linesArr.length ? ("<div class=\"chhand-guide-card\" style=\"border-color:#22C55E;\"><div style=\"font-size:13px; color:#15803D; font-weight:700;\">✅ शास्त्रीय दृष्टि से उत्तम! सभी पंक्तियाँ छंद-विधान के अनुरूप शुद्ध हैं।</div></div>") : "");

  resBox.innerHTML =
    "<div class=\"chhand-detect-card\"><div class=\"chhand-badge-main\">🎭 " + esc(det.name) + "</div>" + (det.statusLabel ? (" <span class=\"mini-badge\">" + esc(det.statusLabel) + "</span>") : "") + "<div style=\"font-size:13px; margin-top:6px; line-height:1.6; color:var(--text); white-space:pre-line;\">" + esc(det.reason) + "</div>" + (det.caution ? ("<div style=\"font-size:12px; margin-top:6px; color:var(--text-muted); line-height:1.5;\">⚠️ <strong>सतर्कता:</strong> " + esc(det.caution) + "</div>") : "") + "</div>" +
    sugHtml +
    linesHtml;
}

function renderMatraPane() {
  var box = document.getElementById("manch-matra");
  if (!box) return;
  var navHtml = "<div class=\"chhand-subnav\">" +
    "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "ganak" ? "active" : "") + "\" onclick=\"setChhandHubTab('ganak')\">⚖️ मात्रागणक</button>" +
    "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "matrik" ? "active" : "") + "\" onclick=\"setChhandHubTab('matrik')\">📐 मात्रिक छंद (" + MATRIK_CHHAND_DATA.length + ")</button>" +
    "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "varnik" ? "active" : "") + "\" onclick=\"setChhandHubTab('varnik')\">🔤 वर्णिक छंद (" + VARNIK_CHHAND_DATA.length + ")</button>" +
  "</div>";

  if (chhandHubTab === "matrik") {
    var matrikDropOpts = MATRIK_CHHAND_DATA.map(function(m) {
      return "<option value=\"" + esc(m.id) + "\" " + (filterChhandId === m.id ? "selected" : "") + ">" + esc(m.name) + " — " + esc(m.sub) + "</option>";
    }).join("");
    box.innerHTML = navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:12px;\">" +
        "<div class=\"section-head\" style=\"margin-top:0;\"><h3 class=\"section-title\">📐 मात्रिक छंद कोष व मापनी (" + MATRIK_CHHAND_DATA.length + " छंद)</h3><span class=\"section-hint\">मात्रा • कल • यति</span></div>" +
        "<div class=\"field\" style=\"margin-bottom:0;\"><label>मात्रिक छंद चुनें (ड्रॉप-डाउन से सीधे छंद की परिभाषा, नियम व उदाहरण देखें)</label>" +
          "<select id=\"matrik-kosh-dropdown\" onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
            "<option value=\"\">— सभी मात्रिक छंद (" + MATRIK_CHHAND_DATA.length + ") —</option>" +
            matrikDropOpts +
          "</select>" +
        "</div>" +
      "</div>" +
      renderDropTapList(MATRIK_CHHAND_DATA);
    return;
  }

  if (chhandHubTab === "varnik") {
    var varnikDropOpts = VARNIK_CHHAND_CATALOG.map(function(c) {
      return "<option value=\"" + esc(c.id) + "\" " + (filterChhandId === c.id ? "selected" : "") + ">" + esc(c.name) + " (" + c.varnaCount + " वर्ण • " + c.laghuGuruStr + ")</option>";
    }).join("");
    box.innerHTML = navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:12px;\">" +
        "<div class=\"section-head\" style=\"margin-top:0;\"><h3 class=\"section-title\">🔤 वर्णिक छंद कोष व गण-विधान (" + VARNIK_CHHAND_DATA.length + " छंद)</h3><span class=\"section-hint\">वर्ण • गण • लगावली</span></div>" +
        "<div class=\"field\" style=\"margin-bottom:0;\"><label>वर्णिक छंद चुनें (ड्रॉप-डाउन से सीधे छंद की परिभाषा, गण-क्रम व उदाहरण देखें)</label>" +
          "<select id=\"varnik-kosh-dropdown\" onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
            "<option value=\"\">— सभी वर्णिक छंद (" + VARNIK_CHHAND_DATA.length + ") —</option>" +
            varnikDropOpts +
          "</select>" +
        "</div>" +
      "</div>" +
      renderDropTapList(VARNIK_CHHAND_DATA);
    return;
  }

  var existingTa = document.getElementById("matra-textarea-input");
  var existingRes = document.getElementById("matra-results-container");
  if (!existingTa || !existingRes) {
    var tgtCh = state.matraTargetChhand || "auto";
    var quickChhandOpts = VARNIK_CHHAND_CATALOG.map(function(c) {
      return "<option value=\"" + esc(c.id) + "\">" + esc(c.name) + " (" + c.varnaCount + " वर्ण • " + c.laghuGuruStr + ")</option>";
    }).join("");
    box.innerHTML = navHtml +
      "<div class=\"form-box\">" +
        "<h3 class=\"section-title\" style=\"margin-bottom:8px;\">⚖️ छंद, मात्रागणक व गण-प्रयोग विश्लेषक</h3>" +
        "<div class=\"field\"><label>अभ्यास हेतु लक्षित मात्रिक छंद चुनें (वैकल्पिक — मात्रागणक व सुधार सुझाव हेतु)</label>" +
          "<select id=\"matra-target-select\" onchange=\"state.matraTargetChhand=this.value; updateMatraResultsOnly(true)\">" +
            "<option value=\"auto\" " + (tgtCh === "auto" ? "selected" : "") + ">✨ स्वतः छंद पहचान व सुधार सुझाव</option>" +
            "<option value=\"doha\" " + (tgtCh === "doha" ? "selected" : "") + ">दोहा (13 + 11 मात्राएँ)</option>" +
            "<option value=\"soratha\" " + (tgtCh === "soratha" ? "selected" : "") + ">सोरठा (11 + 13 मात्राएँ)</option>" +
            "<option value=\"chaupai\" " + (tgtCh === "chaupai" ? "selected" : "") + ">चौपाई (16 मात्राएँ)</option>" +
            "<option value=\"rola\" " + (tgtCh === "rola" ? "selected" : "") + ">रोला (24 मात्राएँ • 11+13 यति)</option>" +
            "<option value=\"gitika\" " + (tgtCh === "gitika" ? "selected" : "") + ">गीतिका (26 मात्राएँ • 14+12 यति)</option>" +
            "<option value=\"harigitika\" " + (tgtCh === "harigitika" ? "selected" : "") + ">हरिगीतिका (28 मात्राएँ • 16+12 यति)</option>" +
            "<option value=\"barvai\" " + (tgtCh === "barvai" ? "selected" : "") + ">बरवै (12 + 7 मात्राएँ)</option>" +
          "</select>" +
        "</div>" +
        "<div class=\"field\"><label>शास्त्रीय वर्णिक छंद कोष से किसी छंद की परिभाषा व उदाहरण देखें</label>" +
          "<select id=\"matra-varnik-kosh-select\" onchange=\"if(this.value){ openChhandInCatalog(this.value, 'varnik'); this.value=''; }\">" +
            "<option value=\"\">— वर्णिक छंद कोष चुनें (" + VARNIK_CHHAND_CATALOG.length + " छंद) —</option>" +
            quickChhandOpts +
          "</select>" +
        "</div>" +
        "<textarea id=\"matra-textarea-input\" style=\"width:100%; min-height:96px; padding:10px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\" placeholder=\"यहाँ काव्य पंक्तियाँ लिखें...\" oninput=\"state.matraInput=this.value; updateMatraResultsOnly()\">" + esc(state.matraInput) + "</textarea>" +
      "</div>" +
      "<div id=\"matra-results-container\"></div>";
  } else if (existingTa.value !== (state.matraInput || "")) {
    existingTa.value = state.matraInput || "";
  }
  updateMatraResultsOnly();
}

var DEVANAGARI_LETTERS = ["अ","आ","इ","ई","उ","ऊ","ए","ऐ","ओ","औ","क","ख","ग","घ","च","छ","ज","झ","ट","ठ","ड","ढ","त","थ","द","ध","न","प","फ","ब","भ","म","य","र","ल","व","श","ष","स","ह"];
function getFirstHindiLetter(str) {
  var s = String(str || "");
  var skipChars = " \t\n“\"\'‘’(\[—\-✦❖*0-9०-९.।॥,";
  while (s.length && skipChars.indexOf(s.charAt(0)) !== -1) {
    s = s.slice(1);
  }
  return s ? s.charAt(0) : "";
}
function renderAntakshariPane() {
  var box = document.getElementById("manch-antakshari"); if (!box) return;
  var sel = state.antakshariLetter || "क";
  var matched = state.poems.filter(function(p) { return getFirstHindiLetter(p.content) === sel || getFirstHindiLetter(p.title) === sel; });
  box.innerHTML = "<div class=\"section-head\" style=\"margin-top:0;\"><h2 class=\"section-title\">🔤 काव्य-अंताक्षरी</h2><span class=\"section-hint\">अक्षर चुनें</span></div><div class=\"akshara-grid\">" + DEVANAGARI_LETTERS.map(function(ch) {
    return "<button class=\"ak-btn " + (sel === ch ? "active" : "has-poems") + "\" onclick=\"state.antakshariLetter=\'" + ch + "\'; renderAntakshariPane()\">" + ch + "</button>";
  }).join("") + "</div><h3 class=\"section-title\">✦ ‘" + esc(sel) + "’ अक्षर से रचनाएँ (" + matched.length + ")</h3>" + (matched.length ? ("<div class=\"cards-grid two-col\">" + matched.map(poemCardHTML).join("") + "</div>") : ("<div class=\"empty-box\">‘" + esc(sel) + "’ से कोई रचना नहीं मिली।</div>"));
}

function drawCertificateCanvas(triggerDownload) {
  var canvas = document.getElementById("cert-canvas"); if (!canvas) return;
  var ctx = canvas.getContext("2d"); var W = 1400, H = 1000;
  var title = (state.certTitle || "चौपाल गौरव सम्मान-पत्र").trim();
  var recipient = (state.certName || "सम्मानित रचनाकार").trim();
  var award = (state.certAward || "विशिष्ट काव्य सम्मान").trim();
  var reason = (state.certReason || "").trim();
  var dateStr = (state.certDate || "").trim();
  var signStr = (state.certSign || "राहुल द्विवेदी 'स्मित'").trim();

  var loadLogo = function(src) {
    return new Promise(function(resolve) {
      var target = String(src || "").trim() || window.KC_LOGO_FALLBACK_DATA_URL || "";
      if (!target) return resolve(null);
      var retried = false;
      var img = new Image();
      if (target.indexOf("data:") !== 0) img.crossOrigin = "anonymous";
      img.onload = function() { resolve(img); };
      img.onerror = function() {
        if (!retried && window.KC_LOGO_FALLBACK_DATA_URL && target !== window.KC_LOGO_FALLBACK_DATA_URL) {
          retried = true;
          img.crossOrigin = null;
          img.src = window.KC_LOGO_FALLBACK_DATA_URL;
          return;
        }
        resolve(null);
      };
      img.src = target;
    });
  };

  loadLogo(state.settings.logo || "").then(function(logoImg) {
    var bgGrad = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 920);
    bgGrad.addColorStop(0, "#FFFDF7");
    bgGrad.addColorStop(0.65, "#FBF0D8");
    bgGrad.addColorStop(1, "#EED19B");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#6B111B"; ctx.lineWidth = 14; ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.strokeStyle = "#C6922C"; ctx.lineWidth = 5; ctx.strokeRect(54, 54, W - 108, H - 108);
    ctx.strokeStyle = "#8C5A12"; ctx.lineWidth = 1.8; ctx.strokeRect(68, 68, W - 136, H - 136);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    var yCur = 148;

    if (logoImg) {
      var sz = 104;
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, 128, sz / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
      ctx.drawImage(logoImg, W / 2 - sz / 2, 128 - sz / 2, sz, sz);
      ctx.restore();
      ctx.strokeStyle = "#C6922C"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, 128, sz / 2 + 2, 0, Math.PI * 2); ctx.stroke();
      yCur = 228;
    }

    ctx.fillStyle = "#6B111B"; ctx.font = "700 44px 'Yatra One', serif";
    ctx.fillText(state.settings.appName || "काव्य चौपाल", W / 2, yCur);
    ctx.fillStyle = "#8C5A12"; ctx.font = "600 21px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("हिंदी साहित्य, छंद एवं सृजन का गरिमामय डिजिटल मंच", W / 2, yCur + 32);

    var divY = yCur + 56;
    ctx.fillStyle = "#5B1118"; ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(title, W / 2, divY + 66);

    ctx.fillStyle = "#4A2C1D"; ctx.font = "600 25px 'Noto Serif Devanagari', serif";
    ctx.fillText("यह सारस्वत सम्मान-पत्र सादर समर्पित किया जाता है", W / 2, divY + 114);

    var nameY = divY + 188;
    ctx.fillStyle = "#6B111B"; ctx.font = "700 60px 'Yatra One', serif";
    ctx.fillText(recipient, W / 2, nameY + 4);

    ctx.fillStyle = "#8C5A12"; ctx.font = "700 28px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(award, W / 2, nameY + 68);

    ctx.fillStyle = "#26140D"; ctx.font = "500 25px 'Noto Serif Devanagari', serif";
    var words = reason.split(" ");
    var linesOut = []; var cur = "";
    words.forEach(function(w) {
      var test = cur ? (cur + " " + w) : w;
      if (ctx.measureText(test).width > W - 280) { if (cur) linesOut.push(cur); cur = w; }
      else { cur = test; }
    });
    if (cur) linesOut.push(cur);
    linesOut.slice(0, 3).forEach(function(ln, idx) {
      ctx.fillText(ln, W / 2, nameY + 118 + idx * 38);
    });

    var footY = H - 115;
    ctx.textAlign = "left";
    ctx.fillStyle = "#4A2C1D"; ctx.font = "700 23px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("दिनांक: " + dateStr, 115, footY);

    ctx.textAlign = "right";
    ctx.fillStyle = "#6B111B"; ctx.font = "700 23px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(signStr, W - 115, footY);

    var url = canvas.toDataURL("image/png");
    var img = document.getElementById("cert-preview-img");
    if (img) img.src = url;
    if (triggerDownload) {
      if (typeof window.kcDownloadImageDataUrl === "function") {
        window.kcDownloadImageDataUrl(url, "kavya-chaupal-samman-" + Date.now() + ".png", "काव्य चौपाल — सारस्वत सम्मान-पत्र", "काव्य चौपाल सम्मान-पत्र");
      } else {
        var a = document.createElement("a");
        a.download = "kavya-chaupal-samman-" + Date.now() + ".png"; a.href = url; a.click();
        showToast("सारस्वत सम्मान-पत्र (HD PNG) डाउनलोड हुआ 🏅");
      }
    }
  });
}

/* Outdated Pollinations / API-key AI block replaced by KC_NEXTGEN_AI_V14 & KC_ART_ENGINE_V14 below */
var aiStudioTab = "qa";
var aiChatHistory = [];
var aiLastImageUrl = "";
var aiLastImagePrompt = "";
var aiBusy = false;

function injectPWAManifest() {
  try {
    if (document.querySelector('link[rel="manifest"]')) return;
    var manifest = { name: "काव्य चौपाल", short_name: "काव्य चौपाल", start_url: ".", display: "standalone", background_color: "#2B070D", theme_color: "#5B1118" };
    var blob = new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" });
    var link = document.createElement("link"); link.rel = "manifest"; link.href = URL.createObjectURL(blob); document.head.appendChild(link);
  } catch (e) {}
}

var navDepth = 0, ignoreNextPop = false;
function pushAppView(tag) { if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return; try { navDepth += 1; window.history.pushState({ kcView: tag, depth: navDepth }, "", "#" + tag + "-" + navDepth); } catch (e) {} }
function syncBackAfterUiClose() { if (navDepth > 0) { navDepth -= 1; } /* [v25.13] Never auto-trigger browser history back on UI close */ }
function handleSystemBackStep() {
  if (ignoreNextPop) { ignoreNextPop = false; return; }
  var splash = document.getElementById("splash-screen"); if (splash && !splash.classList.contains("hide")) { dismissSplash(true); return; }
  var modalIds = ["kc-notif-wizard-modal", "shabdakosh-modal", "video-editor-modal", "chhand-admin-editor-modal", "kc-daily-admin-modal", "ai-modal", "admin-preview-modal", "bhav-modal", "admin-modal", "submit-modal", "video-modal", "pdf-modal", "notif-modal", "reader-modal"];
  for (var i = 0; i < modalIds.length; i++) {
    var m = document.getElementById(modalIds[i]); if (m && m.classList.contains("open")) { closeModal(modalIds[i], true); return; }
  }
  if (state.activeTab === "poets" && state.activePoetName) { closePoetDetail(true); return; }
  if (state.activeTab === "admins" && state.activeAdminId) { closeAdminDetail(true); return; }
  if (state.activeTab !== "poems") { switchTab("poems", true); return; }
}
function initSmartBackNavigation() { window.addEventListener("popstate", handleSystemBackStep); }

// [v103] NEVER stamp legacy purple text-posters onto loaded poems at boot — preserve saved permanent covers cleanly!

var KC_VIEW_STATE_KEY = "kavya_chaupal_view_state_v1";
var KC_SPLASH_SEEN_KEY = "kavya_chaupal_splash_seen_v1";

function persistCurrentViewState() {
  try {
    sessionStorage.setItem(KC_VIEW_STATE_KEY, JSON.stringify({
      activeTab: state.activeTab,
      manchSub: state.manchSub,
      cornerSubTab: state.cornerSubTab,
      activePoetName: state.activePoetName,
      activeAdminId: state.activeAdminId
    }));
  } catch (e) {}
}

function restoreCurrentViewStateOnRefresh() {
  try {
    var raw = sessionStorage.getItem(KC_VIEW_STATE_KEY);
    if (!raw) return false;
    var v = JSON.parse(raw);
    if (!v) return false;
    if (v.activeTab) state.activeTab = v.activeTab;
    if (v.manchSub) state.manchSub = v.manchSub;
    if (v.cornerSubTab) state.cornerSubTab = v.cornerSubTab;
    if (v.activePoetName) state.activePoetName = v.activePoetName;
    if (v.activeAdminId) state.activeAdminId = v.activeAdminId;

    document.querySelectorAll(".tab-view").forEach(function(sec) { sec.classList.remove("active"); });
    var targetSec = document.getElementById("tab-" + state.activeTab);
    if (targetSec) targetSec.classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === state.activeTab); });

    if (state.activeTab === "poets") {
      var pList = document.getElementById("poets-list-view");
      var pDet = document.getElementById("poet-detail-view");
      if (state.activePoetName) {
        if (pList) pList.style.display = "none";
        if (pDet) pDet.style.display = "block";
      } else {
        if (pList) pList.style.display = "block";
        if (pDet) pDet.style.display = "none";
      }
    }
    if (state.activeTab === "admins") {
      var aList = document.getElementById("admins-list-view");
      var aDet = document.getElementById("admin-detail-view");
      if (state.activeAdminId) {
        if (aList) aList.style.display = "none";
        if (aDet) aDet.style.display = "block";
      } else {
        if (aList) aList.style.display = "block";
        if (aDet) aDet.style.display = "none";
      }
    }
    if (state.activeTab === "manch") {
      setManchSub(state.manchSub || "events");
    }
    return true;
  } catch (e) {
    return false;
  }
}

applyTheme(window.kcSafeGetLS(THEME_KEY, "light") || "light");
// [v26.05] 0ms Instant Persistent Login Hydration (Zero re-login delay on app reopen!)
(function kcHydrateInstantLoginAtBoot() {
  try {
    var rawSess = localStorage.getItem("kc_instant_auth_session_v1") || "";
    if (!rawSess || rawSess.indexOf("{") !== 0) return;
    var u = JSON.parse(rawSess);
    if (u && u.email && !state.currentUser) {
      var cleanEm = String(u.email).toLowerCase().trim();
      state.currentUser = {
        uid: u.uid || "",
        email: cleanEm,
        displayName: u.displayName || u.name || "",
        name: u.name || u.displayName || "",
        photoURL: u.photoURL || u.photo || "",
        photo: u.photo || u.photoURL || "",
        restoredFromInstantCache: true
      };
      if (u.isAdmin) state.adminUnlocked = true;
    }
  } catch (e) {}
})();

var isLaunchingForCall = false;
try {
  if (window.KCNativeNotify && typeof window.KCNativeNotify.hasPendingCallAction === "function" && window.KCNativeNotify.hasPendingCallAction()) {
    isLaunchingForCall = true;
  }
  if (location.search && /callRoom=|answer_call/i.test(location.search)) isLaunchingForCall = true;
} catch (e) {}

var hadSessionSplash = false;
try { hadSessionSplash = (sessionStorage.getItem(KC_SPLASH_SEEN_KEY) === "1"); } catch (e) {}
var restoredView = restoreCurrentViewStateOnRefresh();
if (isLaunchingForCall || hadSessionSplash || restoredView) {
  var spEl = document.getElementById("splash-screen");
  if (spEl) {
    spEl.classList.add("hide");
    if (isLaunchingForCall) spEl.style.display = "none";
  }
} else {
  try { sessionStorage.setItem(KC_SPLASH_SEEN_KEY, "1"); } catch (e) {}
  initSplashParticles();
  startSplashTimer();
}
// v26.05 TURBO SINGLE-PASS BOOT: Defer DOM build until all script wrappers finish parsing (ZERO 4x duplicate renders!)
initSmartBackNavigation();
window.isLaunchingForCall = isLaunchingForCall;
if (isLaunchingForCall) {
  try { initFirebaseSync(); } catch (e) {}
  setTimeout(function() {
    try { if (!(window.kcIsMediaBusy && window.kcIsMediaBusy())) window.renderAll(); } catch (e) {}
  }, 900);
} else {
  try { initFirebaseSync(); } catch (e) {}
  setTimeout(function() { try { injectPWAManifest(); } catch (e) {} }, 600);
}
window.addEventListener("beforeunload", function() {
  persistCurrentViewState();
});


(function kcV2605EmotiveBhavStudioAndCorePolish() {
  var LOGO_SRC = window.KC_LOGO_FALLBACK_DATA_URL || "./icon-512.png";
  var escFn = typeof esc === "function" ? esc : function(s) { return String(s || "").replace(/[&<>"]/g, function(c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };

  // 1. Upgraded 5-Style Bhav Card Studio (Colored Pencil Sketch + Realistic Cinematic + Royal Themes)
  window.renderBhavStudio = function() {
    var body = document.getElementById("bhav-studio-body");
    var p = (window.state && state.poems || []).find(function(x) { return x.id === state.bhavPoemId; });
    if (!body || !p) return;
    if (!state.bhavTheme) state.bhavTheme = "colored_pencil";
    var themes = [
      { id: "colored_pencil", name: "🎨 कलर्ड पेंसिल स्केच" },
      { id: "cinematic_real", name: "🎬 रियलिस्टिक सिनेमैटिक" },
      { id: "royal_crimson",  name: "🪔 भव्य सिंदूरी मखमल" },
      { id: "parchment",      name: "📜 प्राचीन पाण्डुलिपि" },
      { id: "night_mehfil",   name: "🌙 रात्रि चाँदनी" }
    ];
    body.innerHTML =
      '<div class="field"><label>1. कला शैली चुनें (जीवंत स्केच / सिनेमैटिक)</label>' +
      '<div class="theme-cards-row">' +
      themes.map(function(t) {
        return '<button type="button" class="theme-opt ' + (state.bhavTheme === t.id ? "active" : "") + '" onclick="state.bhavTheme=\'' + t.id + '\'; renderBhavStudio();">' + t.name + '</button>';
      }).join("") +
      '</div></div>' +
      '<div class="field"><label>2. कार्ड पर दर्शित काव्य पंक्तियाँ</label>' +
      '<textarea style="min-height:84px;" oninput="state.bhavCustomText=this.value; drawBhavCardCanvas(false)">' + escFn(state.bhavCustomText || p.content || "") + '</textarea></div>' +
      '<img id="bhav-preview-img" class="studio-preview-img" alt="भाव-चित्र पूर्वावलोकन" />' +
      '<div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">' +
        '<button type="button" class="action-btn gold" onclick="drawBhavCardCanvas(true)">⬇️ 1080×1080 HD गैलरी में सेव</button>' +
        '<button type="button" class="action-btn primary" onclick="kcShareCurrentBhavCard()">📲 कार्ड शेयर करें</button>' +
      '</div>';
    drawBhavCardCanvas(false);
  };

  function loadImgSafe(url, cb) {
    if (!url) { cb(null); return; }
    var im = new Image();
    im.crossOrigin = "anonymous";
    var done = false;
    var fin = function(res) { if (!done) { done = true; cb(res); } };
    im.onload = function() { fin(im); };
    im.onerror = function() { fin(null); };
    setTimeout(function() { fin(null); }, 2600);
    im.src = url;
  }

  window.drawBhavCardCanvas = function(triggerDownload) {
    var st = window.state || {};
    var poems = Array.isArray(st.poems) ? st.poems : [];
    var p = poems.find(function(x) { return x.id === st.bhavPoemId; }) || poems[0];
    if (!p) return;

    var canvas = document.getElementById("bhav-canvas") || document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var poetStr = String(p.poet || "काव्य चौपाल").trim();
    var titleStr = String(p.title || "काव्य चौपाल").trim();
    var linesRaw = String(st.bhavCustomText || p.content || "").split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 6);
    var themeId = st.bhavTheme || "colored_pencil";

    var ptObj = (typeof getAllPoetObjects === "function") ? getAllPoetObjects().find(function(x) { return x && x.name === poetStr; }) : null;
    var poetPhotoUrl = (ptObj && ptObj.photo) ? ptObj.photo : "";
    var realVis = (typeof window.kcGetRealVisualForPoem === "function") ? window.kcGetRealVisualForPoem(p) : null;
    var bgPhotoUrl = (realVis && realVis.isPhoto && realVis.url) ? realVis.url : "";

    var paintAll = function(bgImg, poetImg, logoImg) {
      var isPencil = (themeId === "colored_pencil");
      var isCine = (themeId === "cinematic_real");
      var pals = {
        colored_pencil: { c1: "#FBF3E4", c2: "#E7CFA4", border: "#8C4A08", title: "#5E1019", body: "#23120B", badge: "#7B1620", light: true },
        cinematic_real: { c1: "#3E0A12", c2: "#160409", border: "#F7DC8B", title: "#FFF4CC", body: "#FFFDF7", badge: "#FDE047", light: false },
        royal_crimson:  { c1: "#6B0F1A", c2: "#24050B", border: "#F7DC8B", title: "#FFE8A3", body: "#FFF9EC", badge: "#F7DC8B", light: false },
        parchment:      { c1: "#FDF5E4", c2: "#E6C285", border: "#8C4A08", title: "#6B111A", body: "#24120B", badge: "#7B1620", light: true },
        night_mehfil:   { c1: "#182246", c2: "#080B18", border: "#E8C068", title: "#FCE29A", body: "#F6EFE2", badge: "#E8C068", light: false }
      };
      var pal = pals[themeId] || pals.colored_pencil;

      // 1. Background Base
      var g = ctx.createLinearGradient(0, 0, 1080, 1080);
      g.addColorStop(0, pal.c1);
      g.addColorStop(1, pal.c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1080);

      // 2. Real Emotive Artwork Layer (Cinematic or Colored-Pencil Sketch Treatment!)
      if (bgImg && bgImg.naturalWidth > 0) {
        ctx.save();
        var ir = bgImg.naturalWidth / bgImg.naturalHeight;
        var sx = 0, sy = 0, sw = bgImg.naturalWidth, sh = bgImg.naturalHeight;
        if (ir > 1) { sw = sh; sx = (bgImg.naturalWidth - sw) * 0.5; }
        else { sh = sw; sy = (bgImg.naturalHeight - sh) * 0.5; }
        if (isPencil) {
          try { ctx.filter = "contrast(1.22) saturate(1.38) brightness(1.14) sepia(0.18)"; } catch (ef) {}
          ctx.globalAlpha = 0.58;
          ctx.drawImage(bgImg, sx, sy, sw, sh, 44, 44, 992, 992);
          ctx.globalAlpha = 1.0;
          try { ctx.filter = "none"; } catch (ef2) {}
          // Fine-art Colored-Pencil cross-hatch paper grain texture!
          ctx.strokeStyle = "rgba(120, 68, 22, 0.08)";
          ctx.lineWidth = 1.2;
          for (var d = -1080; d < 2160; d += 14) {
            ctx.beginPath(); ctx.moveTo(d, 44); ctx.lineTo(d + 540, 1036); ctx.stroke();
          }
          var pScrim = ctx.createLinearGradient(0, 140, 0, 1040);
          pScrim.addColorStop(0, "rgba(253,245,228,0.58)");
          pScrim.addColorStop(0.45, "rgba(253,245,228,0.72)");
          pScrim.addColorStop(1, "rgba(244,226,192,0.92)");
          ctx.fillStyle = pScrim;
          ctx.fillRect(44, 44, 992, 992);
        } else {
          try { ctx.filter = isCine ? "contrast(1.12) saturate(1.18) brightness(0.92)" : "brightness(0.75) saturate(1.1)"; } catch (ef3) {}
          ctx.globalAlpha = isCine ? 0.88 : 0.42;
          ctx.drawImage(bgImg, sx, sy, sw, sh, 44, 44, 992, 992);
          ctx.globalAlpha = 1.0;
          try { ctx.filter = "none"; } catch (ef4) {}
          var dScrim = ctx.createLinearGradient(0, 44, 0, 1036);
          dScrim.addColorStop(0, "rgba(18,4,8,0.52)");
          dScrim.addColorStop(0.5, "rgba(18,4,8,0.62)");
          dScrim.addColorStop(1, "rgba(12,3,6,0.90)");
          ctx.fillStyle = dScrim;
          ctx.fillRect(44, 44, 992, 992);
        }
        ctx.restore();
      }

      // 3. Royal Double Frame
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 9;
      ctx.strokeRect(32, 32, 1016, 1016);
      ctx.lineWidth = 2.5;
      ctx.strokeRect(50, 50, 980, 980);

      // 4. Top Kavya Chaupal Logo & Header
      if (logoImg && logoImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(540, 112, 42, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logoImg, 498, 70, 84, 84);
        ctx.restore();
        ctx.strokeStyle = pal.border;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(540, 112, 42, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.textAlign = "center";
      ctx.fillStyle = pal.title;
      ctx.font = "bold 28px 'Yatra One', 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("काव्य चौपाल", 540, 192);

      // 5. Poem Title
      ctx.font = "bold 46px 'Yatra One', 'Noto Sans Devanagari', sans-serif";
      ctx.fillText(titleStr.slice(0, 34), 540, 266);

      // Decorative Divider
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(220, 294); ctx.lineTo(860, 294); ctx.stroke();

      // 6. Poem Verses Centered Clearly
      ctx.fillStyle = pal.body;
      ctx.font = "600 37px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
      var startY = 368;
      var stepY = 76;
      linesRaw.forEach(function(ln, idx) {
        ctx.fillText(ln.slice(0, 42), 540, startY + idx * stepY);
      });

      // 7. Bottom Poet Mini Circular Portrait + Poet Name Bar
      var barY = 868;
      ctx.save();
      ctx.fillStyle = pal.light ? "rgba(123, 22, 32, 0.92)" : "rgba(16, 4, 8, 0.84)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(170, barY, 740, 96, 48);
      else ctx.rect(170, barY, 740, 96);
      ctx.fill();
      ctx.strokeStyle = "#F7DC8B";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Mini circular poet portrait inside bar
      var avCx = 224, avCy = barY + 48, avR = 36;
      if (poetImg && poetImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath(); ctx.arc(avCx, avCy, avR, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(poetImg, avCx - avR, avCy - avR, avR * 2, avR * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = "#C6922C";
        ctx.beginPath(); ctx.arc(avCx, avCy, avR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2B070D";
        ctx.font = "bold 34px 'Yatra One', serif";
        ctx.fillText(poetStr.charAt(0) || "क", avCx, avCy + 12);
      }
      ctx.strokeStyle = "#FDE047"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(avCx, avCy, avR, 0, Math.PI * 2); ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#FFE8A3";
      ctx.font = "bold 32px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✒️ " + poetStr.slice(0, 26), 280, barY + 58);
      ctx.restore();

      // 8. Footer Brand Strip
      ctx.textAlign = "center";
      ctx.fillStyle = pal.title;
      ctx.font = "bold 22px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✦ काव्य चौपाल • साहित्य का सारस्वत उत्सव ✦", 540, 1012);

      var url = canvas.toDataURL("image/png", 0.95);
      var img = document.getElementById("bhav-preview-img");
      if (img && url) img.src = url;
      if (triggerDownload && url) {
        if (typeof window.kcDownloadImageDataUrl === "function") {
          window.kcDownloadImageDataUrl(url, "kavya-chaupal-bhav-" + (p.id || Date.now()) + ".png", titleStr + " — " + poetStr, "✒️ " + poetStr);
        } else {
          var a = document.createElement("a");
          a.download = "kavya-chaupal-bhav-" + (p.id || Date.now()) + ".png";
          a.href = url;
          a.click();
        }
      }
    };

    // Paint immediately offline-first, then upgrade asynchronously once real photos load!
    loadImgSafe(LOGO_SRC, function(logoImg) {
      paintAll(null, null, logoImg);
      if (bgPhotoUrl || poetPhotoUrl) {
        loadImgSafe(bgPhotoUrl, function(bgImg) {
          loadImgSafe(poetPhotoUrl, function(poetImg) {
            if (bgImg || poetImg) paintAll(bgImg, poetImg, logoImg);
          });
        });
      }
    });
  };
})();
