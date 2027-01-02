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
  "कवि", "कवयित्री", "गीतकार", "ग़ज़लकार", "दोहाकार", "नवगीतकार", "छंदकार", "कहानीकार / लेखक", "समीक्षक / साहित्यकार"
];
var READER_ROLE_OPTIONS = [
  "साहित्य प्रेमी पाठक", "काव्य रसिक / श्रोता", "साहित्य विद्यार्थी", "समीक्षक / पाठक"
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
    .replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग").replace(/ज़/g, "ज")
    .replace(/ड़/g, "ड").replace(/ढ़/g, "ढ").replace(/फ़/g, "फ").replace(/य़/g, "य")
    .replace(/\u093C/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/०/g, " ")
    .replace(/(?:^|\s)(?:डॉ\.?|डा\.?|प्रो\.?|पं\.?|पंडित|श्री|श्रीमती|सुश्री|आचार्य|वरिष्ठ|गीतकार|कवि|कवयित्री|नवगीतकार|स्व\.?)(?=\s|$)/gi, " ")
    .replace(/[‘’'"“”.,।॥,:;|\/\\\-–—_~*`\[\]{}]+/g, " ")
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
      // [v261 ZERO-CROSS-AUTHOR-BLEED]: Exact normalized name ONLY (never merge distinct poets like "धीरज श्रीवास्तव" vs "धीरज श्रीवास्तव धैर्य"!) + strict email-conflict block!
      var pn = kcNormPoetMatchStr(p.poet);
      var nameMatched = !!(pn && names.indexOf(pn) !== -1);
      if (nameMatched) {
        var emailConflicts = !!(pe && emails.length && emails.indexOf(pe) === -1);
        if (!emailConflicts) hit = true;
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
  adminPin: "",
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
  featuredPoemId: "",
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

// [v294 ZERO-DEMO-RESURRECTION]: Never fabricate or re-inject dummy/truncated demo poems under real poets' names!
var DEFAULT_POEMS = [];
var KC_DELETED_POEMS_LS_KEY = "kc_deleted_poem_ids_v1";
function kcGetDeletedPoemMap() {
  try {
    var raw = JSON.parse(localStorage.getItem(KC_DELETED_POEMS_LS_KEY) || "{}") || {};
    var now = Date.now(), out = {};
    Object.keys(raw).forEach(function(k) {
      if (k && (now - Number(raw[k] || 0)) < 604800000) out[k] = Number(raw[k]);
    });
    window.__KC_DELETED_POEM_IDS__ = out;
    return out;
  } catch (e) { return window.__KC_DELETED_POEM_IDS__ || {}; }
}
function kcMarkPoemDeletedLocally(pid) {
  if (!pid) return;
  try {
    var m = kcGetDeletedPoemMap();
    m[String(pid)] = Date.now();
    window.__KC_DELETED_POEM_IDS__ = m;
    localStorage.setItem(KC_DELETED_POEMS_LS_KEY, JSON.stringify(m));
  } catch (e) {}
}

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
      var _hdChgDd = !!((prev.customCover && it.customCover && prev.customCover !== it.customCover) || (prev.aiBhavImage && it.aiBhavImage && prev.aiBhavImage !== it.aiBhavImage));
      if (!base.customCover) base.customCover = prev.customCover || it.customCover || "";
      if (!base.aiBhavImage) base.aiBhavImage = prev.aiBhavImage || it.aiBhavImage || "";
      if (!_hdChgDd && !base.thumbCover) base.thumbCover = prev.thumbCover || it.thumbCover || "";
      if (!base.bhavImage || String(base.bhavImage).indexOf("data:image/svg") === 0) {
        var goodBh = (prev.bhavImage && String(prev.bhavImage).indexOf("http") === 0) ? prev.bhavImage : ((it.bhavImage && String(it.bhavImage).indexOf("http") === 0) ? it.bhavImage : base.bhavImage);
        if (goodBh) base.bhavImage = goodBh;
      }
      if (prev.coverLocked || it.coverLocked) base.coverLocked = true;
      if (!base.photo && !base._photoExplicitlyCleared) {
        var keepPhDd = (prev.photo && String(prev.photo).trim()) || (it.photo && String(it.photo).trim()) || "";
        if (keepPhDd) base.photo = keepPhDd;
      }
      byId[k] = base;
    }
  }
  return order.map(function(k) { return byId[k]; });
}
window.kcDedupeListById = kcDedupeListById;

var cached = safeParseJson(window.kcSafeGetLS(LS_KEY, "null"), null);
if (cached) {
  if (cached.settings) state.settings = Object.assign({}, DEFAULT_SETTINGS, cached.settings, { socials: Object.assign({}, DEFAULT_SETTINGS.socials, cached.settings.socials || {}) });
  var _bootDelPm = kcGetDeletedPoemMap();
  if (Array.isArray(cached.poems) && cached.poems.length) state.poems = kcDedupeListById(cached.poems).filter(function(x) { return x && x.id && !_bootDelPm[x.id]; });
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
        if (updated) {
          if (typeof window.kcInvalidateRankingCache === "function") window.kcInvalidateRankingCache();
          if (typeof window.reconcileAllPoetAdminLinks === "function") window.reconcileAllPoetAdminLinks(true);
          if (typeof window.renderAll === "function") window.renderAll();
        }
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
        var _delPmIdb = kcGetDeletedPoemMap();
        var _cleanIdbP = Array.isArray(rP.result) ? rP.result.filter(function(x) { return x && x.id && !_delPmIdb[x.id]; }) : [];
        if (_cleanIdbP.length > (state.poems ? state.poems.length : 0)) {
          state.poems = kcDedupeListById((state.poems || []).concat(_cleanIdbP)).filter(function(x) { return x && x.id && !_delPmIdb[x.id]; });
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
  if (immediate && !(window.kcIsMediaBusy && window.kcIsMediaBusy())) {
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
    if (isUserTypingInForm() || (window.kcIsMediaBusy && window.kcIsMediaBusy())) {
      // [v245 LIVE SOCIAL CHAT WHILE TYPING]: Update ONLY active DM/Group message scroll list without closing keyboard or losing draft!
      if (dirty.socialChats && state.activeTab === "social" && typeof window.kcRefreshActiveSocialThreadInPlace === "function") {
        try { window.kcRefreshActiveSocialThreadInPlace(); } catch (eSocIp) {}
      }
      return;
    }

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
    // [Zero-Duplicate Map Merge] NEVER let stale Edge Cache wipe local saves (incl. comments!) AND NEVER shift array indices!
    if (stateKey === "poems" || stateKey === "poets" || stateKey === "pendingPoems" || stateKey === "pendingPoets" || stateKey === "comments") {
      if (stateKey === "poems") {
        var _delPmMap = kcGetDeletedPoemMap();
        arr = arr.filter(function(x) { return x && x.id && !_delPmMap[x.id]; });
      }
      if (stateKey === "comments" && Array.isArray(state.comments) && state.comments.length) {
        var _delCmtMap = window.__KC_DELETED_COMMENT_IDS__ || {};
        var _nowCmtM = Date.now();
        var _inCmtIds = {};
        arr = arr.filter(function(x) { if (!x || !x.id || _delCmtMap[x.id]) return false; _inCmtIds[x.id] = true; return true; });
        state.comments.forEach(function(ec) {
          if (!ec || !ec.id || _delCmtMap[ec.id] || _inCmtIds[ec.id]) return;
          if (ec._kcLiveFetchedAt || (ec.createdAt && (_nowCmtM - Number(ec.createdAt)) < 600000)) {
            arr.unshift(ec);
            _inCmtIds[ec.id] = true;
          }
        });
      }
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
      // [v136 PERSISTENT RECENT-SAVES SHIELD]: Hydrate 24-hr local saves from localStorage so app restart NEVER drops newly posted poems!
      if (typeof window.kcHydrateRecentLocalSaves === "function") window.kcHydrateRecentLocalSaves();
      var recMap = (window.__KC_RECENT_LOCAL_SAVES__ && window.__KC_RECENT_LOCAL_SAVES__[stateKey]) || {};
      var nowR = Date.now();
      Object.keys(recMap).forEach(function(rid) {
        var ent = recMap[rid];
        if (!ent || !ent.doc || (nowR - (ent.savedAt || 0)) > 86400000) return;
        if (!mapById[rid]) {
          mapById[rid] = ent.doc;
          orderKeys.unshift(rid);
        } else {
          var remoteItem = mapById[rid];
          if (Number(ent.doc.updatedAt || ent.savedAt || 0) > Number(remoteItem.updatedAt || remoteItem.createdAt || 0)) {
            var mergedLoc = Object.assign({}, remoteItem, ent.doc);
            // [v261 PHOTO-SAFE LOCAL SAVE MERGE]: Slimmed localStorage save strips >4KB data: photo to ""; never overwrite valid cloud photo!
            if (!mergedLoc.photo && !mergedLoc._photoExplicitlyCleared && remoteItem.photo) mergedLoc.photo = remoteItem.photo;
            mapById[rid] = mergedLoc;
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
              ex.thumbCover = nu.thumbCover || "";
              ex.coverLocked = true;
              if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(ex.id, nu.thumbCover || nuCov);
            } else if (nu.thumbCover && nu.thumbCover !== ex.thumbCover && String(nu.thumbCover).indexOf("http") === 0) {
              ex.thumbCover = nu.thumbCover;
              if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(ex.id, nu.thumbCover);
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
            thumbCover: _op.thumbCover || "",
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
          var _hdChgM = !!((_np.customCover && _pm.customCover && _np.customCover !== _pm.customCover) || (_np.aiBhavImage && _pm.aiBhavImage && _np.aiBhavImage !== _pm.aiBhavImage));
          if (!_np.customCover && _pm.customCover) _np.customCover = _pm.customCover;
          if (!_np.aiBhavImage && _pm.aiBhavImage) _np.aiBhavImage = _pm.aiBhavImage;
          if (!_hdChgM && !_np.thumbCover && _pm.thumbCover) _np.thumbCover = _pm.thumbCover;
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
      try { window.kcPreloadTopPoemCovers(arr.slice(0, 8)); } catch (e) {}
    }
    _kcColFingerprints[stateKey] = fp;
    state[stateKey] = arr;
    window.__kcCloudCollectionsLoaded = window.__kcCloudCollectionsLoaded || {};
    window.__kcCloudCollectionsLoaded[stateKey] = true;
    if (stateKey === "poets" || stateKey === "admins" || stateKey === "pendingPoets") {
      if (typeof window.kcInvalidateRankingCache === "function") { try { window.kcInvalidateRankingCache(); } catch (e) {} }
      if (typeof window.reconcileAllPoetAdminLinks === "function") { try { window.reconcileAllPoetAdminLinks(true); } catch (e) {} }
      if (typeof window.kcRefreshLoggedInProfileNow === "function") { try { window.kcRefreshLoggedInProfileNow(true); } catch (e) {} }
    }
    if (stateKey === "comments") {
      try {
        var _rmOpen = document.getElementById("reader-modal");
        if (_rmOpen && _rmOpen.classList.contains("open") && state.currentReaderPoemId && typeof window.kcRefreshPoemCommentsInReader === "function") {
          window.kcRefreshPoemCommentsInReader(state.currentReaderPoemId);
        }
        var _vmOpen = document.getElementById("video-modal");
        if (_vmOpen && _vmOpen.classList.contains("open") && window.__kcActiveVideoModalId && typeof window.kcRenderVideoEngagementBox === "function") {
          window.kcRenderVideoEngagementBox(window.__kcActiveVideoModalId);
        }
      } catch (eCmtUi) {}
    }
    saveLocalCache();
    kcScheduleSilentBgSync(stateKey);
  }

  function kcApplySettingsDoc(data) {
    if (!data || typeof data !== "object") return;
    cloudStatus = "live";
    updateSyncUI();
    var nextSettings = Object.assign({}, DEFAULT_SETTINGS, data, { socials: Object.assign({}, DEFAULT_SETTINGS.socials, data.socials || {}) });
    if (nextSettings.appShareUrl && ((typeof window.kcIsDeadLegacyShareUrl === "function" && window.kcIsDeadLegacyShareUrl(nextSettings.appShareUrl)) || String(nextSettings.appShareUrl).indexOf("play.google.com") !== -1)) {
      nextSettings.appShareUrl = window.KC_DEEP_LINK_BASE || DEFAULT_SETTINGS.appShareUrl;
    }
    var nextSig = window.kcFastHash(JSON.stringify({ n: nextSettings.appName, t: nextSettings.tagline, s: data.chaupalSahityaIds || [], sp: data.chaupalSahityaPoets || [], w: nextSettings.pushWebhookUrl || "", rc: nextSettings.remoteConfig || null }));
    state.settings = nextSettings;
    if (typeof window.kcApplyRemoteConfigNow === "function") window.kcApplyRemoteConfigNow();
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
    // [v141 ZERO-BANDWIDTH ETAG 304]: Revalidate with Cloudflare Edge/KV using If-None-Match -> 0 bytes when unchanged!
    window._kcCatalogEtags = window._kcCatalogEtags || {};
    var reqHdrs = {};
    if (!forceFresh && window._kcCatalogEtags[part]) reqHdrs["If-None-Match"] = window._kcCatalogEtags[part];
    var fOpts = { method: "GET", cache: forceFresh ? "no-store" : "no-cache", headers: reqHdrs };
    if (part === "core") window._kcLastEdgeCoreSyncAt = Date.now();
    if (ctrl) fOpts.signal = ctrl.signal;
    return fetch(url, fOpts).then(function(r) {
      if (tId) clearTimeout(tId);
      if (r.status === 304) return { __kcNotModified304: true, ok: true };
      if (!r.ok) throw new Error("HTTP " + r.status);
      try { var etH = r.headers && r.headers.get && r.headers.get("ETag"); if (etH) window._kcCatalogEtags[part] = etH; } catch (eEt) {}
      return r.json();
    }, function(err) {
      if (tId) clearTimeout(tId);
      throw err;
    }).then(function(d) {
      if (d && d.__kcNotModified304) {
        window.__KC_EDGE_CATALOG_STATUS__ = "edge_live";
        cloudStatus = "live";
        updateSyncUI();
        return true;
      }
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
          // [v201 DETERMINISTIC DICT READY GATE]: Buffer cloud words if 06 has not hydrated yet so verified entries are NEVER clobbered!
          window.__KC_PENDING_CLOUD_SHABDAKOSH__ = d.shabdakosh;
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
  window.kcPurgeEdgeCatalog = function(section, deletedId, upsertDoc) {
    try {
      var coreCols = { settings: 1, poems: 1, poets: 1, admins: 1, custom_riddles: 1, custom_sahityakars: 1 };
      // [v127 ZERO-REBUILD-STORM]: Routine follows/social_users NEVER wipe /catalog/extra KV; [v254 LIVE COMMENTS KV UPSERT]: comments use strict in-place upsert/prune ONLY (0 full rebuilds!)
      var extraCols = { events: 1, videos: 1, ebooks: 1, competition: 1, custom_chhands: 1, studio_music: 1, arooz_lexicon: 1, shabdakosh: 1 };
      var isInPlaceCommentMut = (section === "comments" && (!!deletedId || !!(upsertDoc && typeof upsertDoc === "object" && upsertDoc.id)));
      var part = (section === "core" || section === "extra" || section === "both") ? section : (coreCols[section] ? "core" : ((extraCols[section] || isInPlaceCommentMut) ? "extra" : ""));
      if (!part) return;
      // [v153 AUTHENTICATED PURGE]: Attach verified Firebase ID token so Worker /catalog/purge rejects anonymous spoofing!
      var kcSendPurgeAuthed = function(payload) {
        if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return;
        auth.currentUser.getIdToken(false).then(function(idTok) {
          if (!idTok) return;
          var bodyObj = Object.assign({}, payload, { idToken: idTok });
          fetch(kcGetEdgeBaseUrl() + "/catalog/purge", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idTok },
            body: JSON.stringify(bodyObj)
          }).catch(function() {});
        }).catch(function() {});
      };
      // [v123 ZERO-RESURRECTION DELETE]: When deleting a doc, prune it immediately from KV backup too!
      if (deletedId) {
        kcSendPurgeAuthed({ part: part, section: section, deletedId: String(deletedId) });
        return;
      }
      // [v136 INSTANT KV UPSERT]: When saving a poem/poet/event/video/ebook, immediately upsert into Worker KV backup so 0 new poems are ever lost!
      if (upsertDoc && typeof upsertDoc === "object" && upsertDoc.id) {
        var slimUp = {};
        var _privKeysPurge = { adminPin: 1, fcmToken: 1, mobile: 1, deviceToken: 1, pushToken: 1, password: 1, hostSecret: 1 };
        Object.keys(upsertDoc).forEach(function(uk) {
          if (_privKeysPurge[uk]) return;
          var uv = upsertDoc[uk];
          if (typeof uv === "string" && uv.indexOf("data:") === 0 && uv.length > 4096) return;
          slimUp[uk] = uv;
        });
        kcSendPurgeAuthed({ part: part, section: section, upsertDoc: slimUp });
        return;
      }
      // 1.2s per-part debounce coalesces bulk Admin merges/saves into 1 clean KV purge (prevents 1-write/sec KV throttling!)
      if (_kcPurgeEdgeTimers[part]) clearTimeout(_kcPurgeEdgeTimers[part]);
      _kcPurgeEdgeTimers[part] = setTimeout(function() {
        delete _kcPurgeEdgeTimers[part];
        kcSendPurgeAuthed({ part: part });
      }, 1200);
    } catch (e) {}
  };

  var _kcSocialSyncEmail = "";
  window.kcEnsureSocialLiveSync = function() {
    if (_kcSocialDetachTimer) { clearTimeout(_kcSocialDetachTimer); _kcSocialDetachTimer = null; }
    var curEmSoc = (state.currentUser && state.currentUser.email) ? String(state.currentUser.email).toLowerCase().trim() : "";
    if (_kcSocialUnsubs.length && _kcSocialSyncEmail === curEmSoc) return;
    if (_kcSocialUnsubs.length) {
      _kcSocialUnsubs.forEach(function(fn) { try { fn(); } catch (e) {} });
      _kcSocialUnsubs = [];
    }
    _kcSocialSyncEmail = curEmSoc;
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
    // [v201 SCOPED DM & GROUP SYNC]: Separates group traffic from private 1-on-1 DMs (zero other-user DM leak, zero 40-msg DM eviction, zero composite index needed!)
    var _socChatBuckets = { grp: [], dmPart: [], dmSent: [], dmRecv: [] };
    var _flushSocialChatBuckets = function() {
      var byId = {};
      var allB = [].concat(_socChatBuckets.grp, _socChatBuckets.dmPart, _socChatBuckets.dmSent, _socChatBuckets.dmRecv);
      allB.forEach(function(m) { if (m && m.id) byId[m.id] = m; });
      var merged = Object.keys(byId).map(function(k) { return byId[k]; });
      kcApplyListIntoState("socialChats", merged, "createdAt");
    };
    var chatsCol = rootRef.doc("social_chats").collection("items");
    _kcSocialUnsubs.push(chatsCol.where("scope", "==", "group").limit(40).onSnapshot(function(snap) {
      var arr = [];
      snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
      _socChatBuckets.grp = arr;
      _flushSocialChatBuckets();
    }, function() {}));
    if (curEmSoc) {
      _kcSocialUnsubs.push(chatsCol.where("participants", "array-contains", curEmSoc).limit(50).onSnapshot(function(snap) {
        var arr = [];
        snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
        _socChatBuckets.dmPart = arr;
        _flushSocialChatBuckets();
      }, function() {}));
      _kcSocialUnsubs.push(chatsCol.where("senderEmail", "==", curEmSoc).limit(30).onSnapshot(function(snap) {
        var arr = [];
        snap.forEach(function(d) { var dt = d.data() || {}; if (dt.scope !== "group") arr.push(Object.assign({ id: d.id }, dt)); });
        _socChatBuckets.dmSent = arr;
        _flushSocialChatBuckets();
      }, function() {}));
      _kcSocialUnsubs.push(chatsCol.where("receiverEmail", "==", curEmSoc).limit(30).onSnapshot(function(snap) {
        var arr = [];
        snap.forEach(function(d) { var dt = d.data() || {}; if (dt.scope !== "group") arr.push(Object.assign({ id: d.id }, dt)); });
        _socChatBuckets.dmRecv = arr;
        _flushSocialChatBuckets();
      }, function() {}));
    }
    bindLive("social_groups", "socialGroups", "createdAt", 25, false);
    bindLive("social_call_requests", "socialCallRequests", "createdAt", 20, false);
    if (!window._kcSocPermLoadedAt || (Date.now() - window._kcSocPermLoadedAt) > 180000) {
      window._kcSocPermLoadedAt = Date.now();
      kcOneShotCollection("social_permissions", "socialPermissions", "updatedAt", 60);
    }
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
        // [v160 ZERO-REBUILD-STORM]: Use ETag/KV revalidation (false -> 0 Firestore reads; every save/delete already upserts KV in place!)
        window.kcRefreshCloudCatalogNow(false).catch(function() {});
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
        // [v187 MEMBER OWN MESSAGES SYNC]: Fetch only this member's own messages (limit 30, 0 global scan!) so replies survive restarts & 2nd phones!
        rootRef.doc("messages").collection("items").where("senderEmail", "==", myEmC).limit(30).get().then(function(sm) {
          if (sm && !sm.empty) {
            var arrM = Array.isArray(state.messages) ? state.messages.slice() : [];
            sm.forEach(function(dm) {
              var objM = Object.assign({ id: dm.id }, dm.data() || {});
              var idxM = arrM.findIndex(function(x) { return x && x.id === objM.id; });
              if (idxM >= 0) arrM[idxM] = objM; else arrM.push(objM);
            });
            arrM.sort(function(a, b) { return (Number(b && b.createdAt) || 0) - (Number(a && a.createdAt) || 0); });
            state.messages = arrM;
            if (state.activeTab === "corner" && typeof renderMyCorner === "function") {
              try { renderMyCorner(); } catch (eRm) {}
            }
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
        // [v156 LIVE-RELAY SYNC FIX]: 35s window (host writes every 6-10s) + broadcastId match so stale streams never bleed in!
        var _matchBid = (!window.__KC_VIEWER_LIVE_BID__ || !rd.broadcastId || rd.broadcastId === window.__KC_VIEWER_LIVE_BID__);
        var isAct = !!(rd.active && rd.frameData && _matchBid && (Date.now() - Number(rd.updatedAt || 0) < 35000));
        window.chaupalLiveRelayState = {
          active: isAct,
          broadcastId: rd.broadcastId || "",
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
          if (window.__KC_VIEWER_LIVE_TMR__) { clearTimeout(window.__KC_VIEWER_LIVE_TMR__); window.__KC_VIEWER_LIVE_TMR__ = null; }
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
    // [v127 ZERO-BOOT-READ SHIELD]: Only query personal poems directly on boot if Edge catalog failed or cache is empty (My Corner fetches on-demand!)
    if ((!edgeLoadedOk || !hasAnyPoemsNow) && state.currentUser && state.currentUser.email && typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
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

  var _kcNotifFirstSnapDone = false;
  var _kcLiveCatalogPullTimers = { core: null, extra: null };
  var _kcScheduleZeroReadEdgePull = function(partName, delayMs) {
    if (_kcLiveCatalogPullTimers[partName]) clearTimeout(_kcLiveCatalogPullTimers[partName]);
    _kcLiveCatalogPullTimers[partName] = setTimeout(function() {
      _kcLiveCatalogPullTimers[partName] = null;
      if (typeof kcFetchCatalogPart === "function") kcFetchCatalogPart(partName, false).catch(function() {});
    }, delayMs || 2200);
  };
  var _unsubNotifications = rootRef.doc("notifications").collection("items")
    .orderBy("createdAt", "desc")
    .limit(15)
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
        var needLiveCorePull = false;
        var needLiveExtraPull = false;
        snap.docChanges().forEach(function(chg) {
          if (chg.type === "added") {
            var nd = Object.assign({ id: chg.doc.id }, chg.doc.data() || {});
            if (nd.createdAt && (nowMs - Number(nd.createdAt) < 120000)) {
              var nt = String(nd.type || "").toLowerCase();
              if (_kcNotifFirstSnapDone) {
                var _isBgOrPersonal = (document.visibilityState !== "visible") || (nt === "approval" || nt === "reply" || nt === "admin_edit" || nt === "comment" || nt === "comment_reply" || nt === "daad" || nt === "like" || nt === "follow" || nt === "poet_profile" || nt === "missed_call" || nt === "social_chat" || nt === "social_group" || nt === "message" || nt === "ugc_report" || nt === "live_broadcast");
                if (_isBgOrPersonal) triggerDeviceSystemNotification(nd);
                if (nt === "poem" || nt === "admin_edit" || nt === "poet" || nt === "poet_profile") needLiveCorePull = true;
                else if (nt === "event" || nt === "video" || nt === "live_broadcast" || nt === "ebook" || nt === "comment" || nt === "comment_reply") needLiveExtraPull = true;
              }
            }
          }
        });
        _kcNotifFirstSnapDone = true;
        // [v140 LIVE FEED SYNC AT 0 FIRESTORE READS]: Every open phone worldwide sees newly published poems within ~2-15s!
        if (needLiveCorePull) _kcScheduleZeroReadEdgePull("core", 2200);
        if (needLiveExtraPull) _kcScheduleZeroReadEdgePull("extra", 2600);
      } else {
        _kcNotifFirstSnapDone = true;
      }
    }, function() {});
  window.__KC_GLOBAL_UNSUBS__.push(_unsubNotifications);

  // [v140 RESUME FRESHNESS AT 0 FIRESTORE READS]: Returning to app after >45s silently pulls latest Edge-KV poems!
  if (!window.__kcCoreVisSyncBound) {
    window.__kcCoreVisSyncBound = true;
    document.addEventListener("visibilitychange", function() {
      if (document.visibilityState !== "visible") return;
      if (window.__KC_SS_ACTIVE_ROOM_ID__ || (window.chaupalSocialState && chaupalSocialState.activeCallSession)) return;
      if (window.kcIsMediaBusy && window.kcIsMediaBusy()) return;
      var lastAt = Number(window._kcLastEdgeCoreSyncAt || 0);
      if (Date.now() - lastAt > 45000) {
        window._kcLastEdgeCoreSyncAt = Date.now();
        if (typeof kcFetchCatalogPart === "function") {
          kcFetchCatalogPart("core", false).catch(function() {});
          kcFetchCatalogPart("extra", false).catch(function() {});
        }
      }
    });
  }
}

function seedInitialCloudData() {
  if (!db || seededOnce) return;
  seededOnce = true;
  try {
    var batch = db.batch();
    var rootRef = db.collection(ROOT_COL);
    batch.set(rootRef.doc("settings"), state.settings);
    batch.set(rootRef.doc("competition"), state.competition);
    // [v294] Never re-seed demo poems into live Firestore!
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
    if (showFeedback && typeof showToast === "function") showToast("सब कुछ अद्यतन है ✓");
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
        showToast("✅ सभी " + synced + " प्रविष्टियाँ सुरक्षित रूप से सहेजी गईं ✓");
      } else if (synced > 0 && rem > 0) {
        showToast(synced + " सहेजी गईं • " + rem + " शेष हैं");
      } else {
        showToast("⚠️ नेटवर्क धीमा है — कृपया कुछ क्षण बाद पुनः प्रयास करें");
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

// [v147 SILENT X-STYLE BACKGROUND SYNC]: Flush pending writes silently on reconnect — ZERO popup spam!
window.addEventListener("online", function() {
  setTimeout(function() { window.kcFlushPendingCloudWritesNow(false); }, 1200);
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
    var docEm = String((safeData && (section === "social_users" ? (safeData.email || safeData.ownerEmail) : (section === "follows" ? (safeData.followerEmail || safeData.ownerEmail) : ((section === "messages" || section === "notifications") ? (safeData.senderEmail || safeData.ownerEmail || safeData.email) : (safeData.ownerEmail || safeData.email || safeData.authorEmail))))) || "").toLowerCase().trim();
    var _notifTypeW = String((safeData && safeData.type) || "").toLowerCase().trim();
    var _notifBcastMemberOk = (_notifTypeW === "poem" || _notifTypeW === "poet_profile" || _notifTypeW === "swar_sabha" || _notifTypeW === "live_broadcast" || _notifTypeW === "video");
    var _notifTgtOk = (section !== "notifications") || _notifBcastMemberOk || !!(safeData && (safeData.targetEmail || (Array.isArray(safeData.targetEmails) && safeData.targetEmails.length)));
    var memberAllowed = _notifTgtOk && (section === "poems" || section === "poets" || section === "pending_poems" || section === "pending_poets" || section === "social_users" || section === "comments" || section === "messages" || section === "videos" || section === "follows" || section === "notifications");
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


var _kcRecentSavesHydrated = false;
window.kcHydrateRecentLocalSaves = function() {
  if (_kcRecentSavesHydrated) return;
  _kcRecentSavesHydrated = true;
  try {
    var raw = localStorage.getItem("kc_recent_local_saves_v1");
    if (!raw) return;
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    var nowH = Date.now();
    window.__KC_RECENT_LOCAL_SAVES__ = window.__KC_RECENT_LOCAL_SAVES__ || {};
    Object.keys(parsed).forEach(function(mk) {
      var bucket = parsed[mk];
      if (!bucket || typeof bucket !== "object") return;
      if (!window.__KC_RECENT_LOCAL_SAVES__[mk]) window.__KC_RECENT_LOCAL_SAVES__[mk] = {};
      Object.keys(bucket).forEach(function(id) {
        var ent = bucket[id];
        if (ent && ent.doc && (nowH - Number(ent.savedAt || 0)) <= 86400000 && !window.__KC_RECENT_LOCAL_SAVES__[mk][id]) {
          window.__KC_RECENT_LOCAL_SAVES__[mk][id] = ent;
        }
      });
    });
  } catch (e) {}
};
window.kcPersistRecentLocalSaves = function() {
  try {
    var src = window.__KC_RECENT_LOCAL_SAVES__ || {};
    var nowP = Date.now();
    var out = {};
    Object.keys(src).forEach(function(mk) {
      var b = src[mk];
      if (!b || typeof b !== "object") return;
      var entries = Object.keys(b).map(function(id) { return { id: id, ent: b[id] }; })
        .filter(function(x) { return x.ent && x.ent.doc && (nowP - Number(x.ent.savedAt || 0)) <= 86400000; })
        .sort(function(a, b2) { return Number(b2.ent.savedAt || 0) - Number(a.ent.savedAt || 0); })
        .slice(0, 25);
      if (!entries.length) return;
      out[mk] = {};
      entries.forEach(function(x) {
        var slim = {};
        Object.keys(x.ent.doc).forEach(function(k) {
          var v = x.ent.doc[k];
          slim[k] = (typeof v === "string" && v.indexOf("data:") === 0 && v.length > 4096) ? "" : v;
        });
        out[mk][x.id] = { doc: slim, savedAt: x.ent.savedAt };
      });
    });
    localStorage.setItem("kc_recent_local_saves_v1", JSON.stringify(out));
  } catch (e) {}
};

window.kcClearRecentLocalSave = function(section, id) {
  try {
    if (!section || !id) return;
    if (typeof window.kcHydrateRecentLocalSaves === "function") window.kcHydrateRecentLocalSaves();
    var mapKey = section === "pending_poems" ? "pendingPoems" : (section === "pending_poets" ? "pendingPoets" : section);
    var changed = false;
    if (window.__KC_RECENT_LOCAL_SAVES__) {
      if (window.__KC_RECENT_LOCAL_SAVES__[mapKey] && Object.prototype.hasOwnProperty.call(window.__KC_RECENT_LOCAL_SAVES__[mapKey], id)) {
        delete window.__KC_RECENT_LOCAL_SAVES__[mapKey][id];
        changed = true;
      }
      if (window.__KC_RECENT_LOCAL_SAVES__[section] && Object.prototype.hasOwnProperty.call(window.__KC_RECENT_LOCAL_SAVES__[section], id)) {
        delete window.__KC_RECENT_LOCAL_SAVES__[section][id];
        changed = true;
      }
    }
    if (changed && typeof window.kcPersistRecentLocalSaves === "function") window.kcPersistRecentLocalSaves();
    if (typeof kcRemoveFromRetryQueue === "function") {
      kcRemoveFromRetryQueue(section, id);
      if (mapKey !== section) kcRemoveFromRetryQueue(mapKey, id);
    }
  } catch (eClr) {}
};

function cloudSaveDoc(section, id, data) {
  if (section === "poems" && id) {
    try {
      var _dmCl = kcGetDeletedPoemMap();
      if (_dmCl[String(id)]) { delete _dmCl[String(id)]; window.__KC_DELETED_POEM_IDS__ = _dmCl; localStorage.setItem(KC_DELETED_POEMS_LS_KEY, JSON.stringify(_dmCl)); }
    } catch (eClDm) {}
  }
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") {
    window.KC_LIFECYCLE.emit("cloudSaveDoc:before", { section: section, id: id, data: data });
  }
  saveLocalCache(section === "poems" || section === "pending_poems" || section === "poets" || section === "videos");
  var safeData = kcPrepareSafeFirestoreDoc(section, data);
  // Strip any accidental ephemeral blob: URL before writing to Firestore!
  if (safeData && typeof safeData === "object") {
    ["customCover", "aiBhavImage", "bhavImage"].forEach(function(ck) {
      if (typeof safeData[ck] === "string" && safeData[ck].indexOf("blob:") === 0) safeData[ck] = "";
    });
  }
  try {
    if (section === "poems" || section === "poets" || section === "pending_poems" || section === "pending_poets" || section === "videos" || section === "comments") {
      var mapKey = section === "pending_poems" ? "pendingPoems" : (section === "pending_poets" ? "pendingPoets" : section);
      if (!window.__KC_RECENT_LOCAL_SAVES__[mapKey]) window.__KC_RECENT_LOCAL_SAVES__[mapKey] = {};
      window.__KC_RECENT_LOCAL_SAVES__[mapKey][id] = { doc: safeData, savedAt: Date.now() };
      if (typeof window.kcPersistRecentLocalSaves === "function") window.kcPersistRecentLocalSaves();
    }
  } catch (e) {}
  if (!db) {
    return kcTryAdminWorkerSaveDoc(section, id, safeData).then(function(okW) {
      if (!okW) kcEnqueueFailedCloudSave(section, id, safeData);
      return okW;
    });
  }
  var rootRef = db.collection(ROOT_COL);
  // [v201 COUNTER-SAFE MERGE SAVE]: Always merge poems/videos/events/ebooks & omit stale views/daad counters on existing-doc updates!
  var mergeSections = { poets: 1, admins: 1, social_users: 1, fcm_tokens: 1, poems: 1, videos: 1, events: 1, ebooks: 1 };
  var fsPayload = safeData;
  if ((section === "poems" || section === "videos" || section === "events" || section === "ebooks") && safeData && typeof safeData === "object") {
    var isBrandNewDoc = !safeData.createdAt || (Date.now() - Number(safeData.createdAt || 0)) < 15000;
    if (!isBrandNewDoc && !safeData._forceOverwriteCounters) {
      fsPayload = Object.assign({}, safeData);
      delete fsPayload.views;
      delete fsPayload.daad;
      delete fsPayload.likes;
      delete fsPayload.viewCount;
    }
  }
  var writeP = (section === "settings" || section === "competition")
    ? rootRef.doc(section).set(fsPayload, { merge: true })
    : (mergeSections[section]
        ? rootRef.doc(section).collection("items").doc(id).set(fsPayload, { merge: true })
        : rootRef.doc(section).collection("items").doc(id).set(fsPayload));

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
    if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog(section, "", safeData);
    return true;
  }).catch(function(err) {
    console.warn("cloudSaveDoc primary failed, trying verified admin worker fallback:", section, id, err);
    return kcTryAdminWorkerSaveDoc(section, id, safeData).then(function(okW) {
      if (okW) {
        cloudStatus = "live";
        updateSyncUI();
        kcRemoveFromRetryQueue(section, id);
        // [v141 ZERO-REBUILD]: Worker bridge ALREADY upserted KV backup & Edge RAM cleanly — do NOT trigger blank purge!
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
  // [v153 ZERO-GHOST-RESURRECTION]: Clear 24h local save + retry queue immediately on delete/approve/reject!
  if (section === "comments" && id) { window.__KC_DELETED_COMMENT_IDS__ = window.__KC_DELETED_COMMENT_IDS__ || {}; window.__KC_DELETED_COMMENT_IDS__[id] = Date.now(); }
  if (section === "poems" && id) kcMarkPoemDeletedLocally(id);
  if (typeof window.kcClearRecentLocalSave === "function") window.kcClearRecentLocalSave(section, id);
  saveLocalCache(section === "poems" || section === "poets" || section === "videos");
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
    if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog(section, id);
    return true;
  }).catch(function() {
    return kcTryAdminWorkerDeleteDoc(section, id);
  });
}

window.kcTryDeleteOwnPoemViaWorker = function(id) {
  if (id) kcMarkPoemDeletedLocally(id);
  try {
    if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return Promise.resolve(false);
    var base = (typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    var sendDelOwn = function(forceRef) {
      return auth.currentUser.getIdToken(!!forceRef).then(function(idTok) {
        if (!idTok) return { ok: false, status: 401 };
        return fetch(base + "/member/delete-own-poem", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idTok },
          body: JSON.stringify({ id: id, idToken: idTok })
        }).then(function(r) {
          return r.json().catch(function() { return null; }).then(function(j) { return { ok: !!(r.ok && j && j.ok), status: r.status }; });
        }).catch(function() { return { ok: false, status: 0 }; });
      }).catch(function() { return { ok: false, status: 0 }; });
    };
    return sendDelOwn(false).then(function(res1) {
      if (res1 && res1.ok) return true;
      if (res1 && (res1.status === 401 || res1.status === 403)) return sendDelOwn(true).then(function(res2) { return !!(res2 && res2.ok); });
      return false;
    });
  } catch (e) { return Promise.resolve(false); }
};

var chaupalSwRegistration = null;
var kcFcmMessaging = null;
var kcDeferredInstallPrompt = null;
var kcBgKeepAliveEnabled = false;
var _kcSilentAudioCtx = null;
var _kcWakeLockSentinel = null;
var _kcCallNotifPulseTimer = null;
var _notifiedAlertIds = {};

function triggerDeviceSystemNotification(notifItem) {
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("triggerDeviceSystemNotification:before", { notifItem: notifItem });
  if (!notifItem || !notifItem.id) return;
  if (_notifiedAlertIds[notifItem.id]) return;
  if (state.readNotifIds && state.readNotifIds.indexOf(notifItem.id) !== -1) return;
  var myEmail = (state.currentUser && state.currentUser.email || "").toLowerCase().trim();
  var excl = String(notifItem.excludeEmail || "").toLowerCase().trim();
  if (excl && myEmail && excl === myEmail) return;
  var tgt = String(notifItem.targetEmail || "").toLowerCase().trim();
  var tgtArr = Array.isArray(notifItem.targetEmails) ? notifItem.targetEmails.map(function(x) { return String(x || "").toLowerCase().trim(); }).filter(Boolean) : [];
  if (tgt && tgtArr.indexOf(tgt) === -1) tgtArr.unshift(tgt);
  if (tgtArr.length && (!myEmail || tgtArr.indexOf(myEmail) === -1)) return;
  if (!tgtArr.length && !myEmail) return;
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

/* [v217 ZERO-OVERWRITE]: Retired legacy enableDevicePushNotifications() — single canonical owner: 11-auth-ota-admin-back.js */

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

function kcResolvePoemOwnerEmails(poemObj) {
  var out = [];
  if (!poemObj) return out;
  var addE = function(e) {
    var c = String(e || "").toLowerCase().trim();
    if (c && c.indexOf("@") !== -1 && out.indexOf(c) === -1) out.push(c);
  };
  addE(poemObj.ownerEmail); addE(poemObj.email); addE(poemObj.authorEmail);
  if (Array.isArray(poemObj.linkedEmails)) poemObj.linkedEmails.forEach(addE);
  var normFn = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(s) { return String(s || "").trim().toLowerCase(); };
  var rawOwnerNm = poemObj.poet || poemObj.name || poemObj.lowerThirdPoet || "";
  var pKey = rawOwnerNm ? normFn(rawOwnerNm) : "";
  if (typeof getAllPoetObjects === "function") {
    var pts = getAllPoetObjects();
    var pt = pts.find(function(x) {
      if (!x) return false;
      var xe = String(x.ownerEmail || x.email || "").toLowerCase().trim();
      if (out.length && xe && out.indexOf(xe) !== -1) return true;
      if (out.length && Array.isArray(x.linkedEmails) && x.linkedEmails.some(function(le) { return out.indexOf(String(le || "").toLowerCase().trim()) !== -1; })) return true;
      return !!(pKey && normFn(x.name) === pKey);
    });
    if (pt) {
      addE(pt.ownerEmail); addE(pt.email);
      if (Array.isArray(pt.linkedEmails)) pt.linkedEmails.forEach(addE);
    }
  }
  if (window.state && Array.isArray(state.admins) && (pKey || out.length)) {
    state.admins.forEach(function(a) {
      if (!a) return;
      var ae = String(a.ownerEmail || a.email || "").toLowerCase().trim();
      if ((pKey && normFn(a.name) === pKey) || (ae && out.indexOf(ae) !== -1)) {
        addE(ae);
        if (Array.isArray(a.linkedEmails)) a.linkedEmails.forEach(addE);
      }
    });
  }
  return out;
}
function kcResolvePoemOwnerEmail(poemObj) {
  var list = kcResolvePoemOwnerEmails(poemObj);
  return list.length ? list[0] : "";
}
window.kcResolvePoemOwnerEmails = kcResolvePoemOwnerEmails;
window.kcResolvePoemOwnerEmail = kcResolvePoemOwnerEmail;

function pushNotification(title, body, type, targetId, targetEmail, customId) {
  // [v265 ZERO-DUPLICATE NOTIF ID]: Honor deterministic customId (e.g. missed_call per room) & deduplicate in state!
  var id = (customId && typeof customId === "string" && customId.trim()) ? customId.trim().replace(/[^a-zA-Z0-9_.-]/g, "_").slice(0, 96) : ("notif_" + Date.now() + "_" + Math.floor(Math.random() * 999));
  if (customId && Array.isArray(state.notifications) && state.notifications.some(function(x) { return x && x.id === id; })) return;
  var nType = String(type || "info").trim();
  var senderEm = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
  var rawTargets = Array.isArray(targetEmail) ? targetEmail : (targetEmail ? [targetEmail] : []);
  var targetList = [];
  rawTargets.forEach(function(te) {
    var c = String(te || "").toLowerCase().trim();
    if (c && c.indexOf("@") !== -1 && targetList.indexOf(c) === -1) {
      if (senderEm && c === senderEm && nType !== "missed_call") return;
      targetList.push(c);
    }
  });
  // [v234 ZERO-SPAM PERSONAL GUARD] [v264 COMPLETE PERSONAL GUARD]: Never turn personal alerts into global broadcasts; never self-exclude missed_call!
  var personalOnlyTypes = { comment: 1, comment_reply: 1, daad: 1, like: 1, follow: 1, reply: 1, admin_edit: 1, poet_profile: 1, social_chat: 1, social_group: 1, chat: 1, missed_call: 1, message: 1, ugc_report: 1 };
  if (personalOnlyTypes[nType] && targetList.length === 0) return;
  var normTarget = targetList[0] || "";
  var pushExclEm = (nType === "missed_call") ? "" : senderEm;
  var item = {
    id: id,
    title: title,
    body: body,
    type: nType,
    targetId: targetId || "",
    targetEmail: normTarget,
    targetEmails: targetList.length ? targetList : [],
    senderEmail: senderEm,
    excludeEmail: (normTarget || nType === "missed_call") ? "" : senderEm,
    createdAt: Date.now()
  };
  state.notifications = [item].concat((state.notifications || []).filter(function(x) { return x && x.id !== id; }));
  if (state.notifications.length > 40) state.notifications = state.notifications.slice(0, 40);
  cloudSaveDoc("notifications", id, item);
  triggerDeviceSystemNotification(item);
  if (typeof window.kcSendFreePush === "function") {
    window.kcSendFreePush({
      type: nType,
      title: title || "काव्य चौपाल 🪔",
      body: (body || "").slice(0, 180),
      targetId: targetId || id,
      targetEmails: targetList,
      broadcastAll: !normTarget,
      excludeEmail: pushExclEm
    });
  }

  // Dispatch direct email alert to target member or admin
  var emailRecipient = normTarget || ((state.settings && state.settings.adminEmail) ? state.settings.adminEmail.toLowerCase().trim() : "");
  if (emailRecipient) {
    queueEmailAlertInCloud(emailRecipient, title, body, id);
  }
}

/* ================= AI AUTO BHAV IMAGE GENERATOR (ON POEM PUBLISH) ================= */
// [v257 WEIGHTED BOUNDARY-SAFE MOOD DETECTOR]: Handles compound phrases (भारत माँ -> देशभक्ति, गंगा मैया -> भक्ति) & prevents false substring hits!
function detectPoemMood(content, explicitMood) {
  if (explicitMood && MOOD_OPTIONS.some(function(m) { return m.id === explicitMood; })) return explicitMood;
  var txt = String(content || "");
  var isDeva = function(ch) { return !!ch && ch >= "\u0900" && ch <= "\u097F"; };
  var countExact = function(words) {
    var total = 0;
    for (var wi = 0; wi < words.length; wi++) {
      var w = words[wi], pos = 0, hits = 0;
      while ((pos = txt.indexOf(w, pos)) !== -1) {
        if (!isDeva(txt.charAt(pos - 1)) && !isDeva(txt.charAt(pos + w.length))) hits++;
        pos += w.length;
      }
      total += Math.min(hits, 4);
    }
    return total;
  };
  var countStem = function(stems) {
    var total = 0;
    for (var si = 0; si < stems.length; si++) {
      var st = stems[si], pos = 0, hits = 0;
      while ((pos = txt.indexOf(st, pos)) !== -1) {
        if (!isDeva(txt.charAt(pos - 1))) hits++;
        pos += st.length;
      }
      total += Math.min(hits, 4);
    }
    return total;
  };

  var scores = {};
  var add = function(id, pts) { if (pts > 0) scores[id] = (scores[id] || 0) + pts; };

  txt = txt
    .replace(/भारत\s*(?:माँ|मां|माता)|धरती\s*(?:माँ|मां|माता)|मातृभूमि|वन्दे\s*मातरम्?|वंदे\s*मातरम्?/g, function() { add("देशभक्ति व शौर्य", 3); return " "; })
    .replace(/गंगा\s*(?:माँ|मां|मैया)|नदी\s*(?:माँ|मां|मैया)|गौ\s*(?:माता|माँ|मां)/g, function() { add("भक्ति व आध्यात्म", 3); return " "; })
    .replace(/(?:माँ|मां)\s*(?:शारद[ेा]|सरस्वती|वीणावादिनी|लक्ष्मी)/g, function() { add("सरस्वती, लक्ष्मी व गणेश वन्दना", 3); return " "; })
    .replace(/(?:माँ|मां)\s*(?:दुर्गा|भवानी|काली|अम्बे)/g, function() { add("शिव, हनुमान व शक्ति भक्ति", 3); return " "; });

  var rules = [
    ["देशभक्ति व शौर्य", ["देश", "भारत", "तिरंगा", "तिरंगे", "शहीद", "सैनिक", "वतन", "वीर", "रण", "आजाद", "आज़ाद", "आजादी", "आज़ादी", "कश्मीर", "काश्मीर"], ["देशभक्त", "देशप्रेम", "स्वदेश", "राष्ट्रभक्त", "स्वाधीन"]],
    ["सत्ता से प्रश्न व क्रान्ति", ["सत्ता", "सिंहासन", "क्रान्ति", "क्रांति", "विद्रोह", "मशाल", "जनता", "राजनीति", "संविधान", "संसद"], ["आन्दोल", "आंदोल", "तानाशाह"]],
    ["माँ, ममता व मातृत्व", ["अम्मा", "माँ", "मां", "मैया", "ममता", "आँचल", "मातृत्व", "लोरी"], ["मातृस्नेह"]],
    ["पिता, बेटी व परिवार", ["पिता", "बाबूजी", "बेटी", "बिटिया", "कन्या", "परिवार"], []],
    ["श्री राम-सीता भक्ति", ["राम", "श्रीराम", "अयोध्या", "सीता", "जानकी", "रघुपति"], []],
    ["श्री कृष्ण-राधा भक्ति", ["कृष्ण", "कान्हा", "राधा", "मुरली", "वृंदावन", "श्याम"], []],
    ["शिव, हनुमान व शक्ति भक्ति", ["शिव", "महादेव", "भोले", "हनुमान", "बजरंग", "दुर्गा", "भवानी", "काली"], []],
    ["सरस्वती, लक्ष्मी व गणेश वन्दना", ["सरस्वती", "शारदा", "वीणा", "लक्ष्मी", "गणेश", "गणपति"], []],
    ["भक्ति व आध्यात्म", ["प्रभु", "ईश्वर", "भक्ति", "वंदना", "वन्दना", "मंदिर", "मन्दिर", "आरती", "गंगा", "नमन"], []],
    ["किसान, श्रमिक व कर्मयोगी", ["किसान", "कृषक", "मजदूर", "मज़दूर", "कुम्हार", "श्रमिक"], ["रिक्श"]],
    ["नारी संवेदना व सम्मान", ["नारी", "स्त्री", "घूँघट", "लज्जा", "स्वाभिमान"], []],
    ["सावन, वर्षा व वसन्त", ["सावन", "बारिश", "वर्षा", "मेघ", "बादल", "वसन्त", "वसंत"], []],
    ["भारतीय पर्व व लोक-उत्सव", ["होली", "दीपावली", "दिवाली", "छठ", "उत्सव", "पर्व", "त्योहार"], []],
    ["ग़ज़ल, रात्रि व चाँदनी", ["ग़ज़ल", "चाँद", "चांदनी", "चाँदनी", "महफ़िल", "रात", "सितार", "शमा"], []],
    ["विरह, तन्हाई व स्मृति", ["विरह", "तन्हाई", "तन्हा", "सूना", "सन्नाटा", "याद", "यादें"], ["बिछड़"]],
    ["प्रेम व श्रृंगार", ["प्रेम", "प्रिय", "प्रणय", "हृदय", "नेह", "चाहत", "प्रीत", "साँझ", "मिलन"], []],
    ["करुणा व संवेदना", ["आँसू", "दर्द", "पीड़ा", "दुख", "करुण", "अश्रु"], []],
    ["प्रकृति व ऋतु", ["फूल", "नदी", "प्रकृति", "पेड़", "गाँव", "हिमालय", "खेत"], []],
    ["हास्य व व्यंग्य", ["हँसी", "व्यंग्य", "ठहाका", "चुटकी", "कटाक्ष"], []],
    ["बाल साहित्य", ["बच्चों", "बचपन", "तितली", "चंदा", "नन्हे", "खिलौना"], []]
  ];

  var bestId = "प्रेरणा व दर्शन", bestScore = 0;
  for (var ri = 0; ri < rules.length; ri++) {
    var r = rules[ri];
    var sc = (scores[r[0]] || 0) + countExact(r[1]) + countStem(r[2]);
    if (sc > bestScore) { bestScore = sc; bestId = r[0]; }
  }
  return bestId;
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
  // [v187 BHAV-CARD WORD-WRAP]: Never let long Ghanakshari/Kavitt lines clip outside card margins — word-wrap cleanly against innerMaxTextW!
  if (!wrappedLines.length) {
    var wrapSingleLine = function(rawLn, maxW) {
      var words = String(rawLn || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) return [""];
      var out = [];
      var cur = "";
      for (var wi = 0; wi < words.length; wi++) {
        var wd = words[wi];
        var trial = cur ? (cur + " " + wd) : wd;
        if (ctx.measureText(trial).width <= maxW) { cur = trial; }
        else {
          if (cur) out.push(cur);
          if (ctx.measureText(wd).width <= maxW) { cur = wd; }
          else {
            var chBuf = "";
            for (var ci = 0; ci < wd.length; ci++) {
              var chT = chBuf + wd.charAt(ci);
              if (ctx.measureText(chT).width > maxW && chBuf) { out.push(chBuf); chBuf = wd.charAt(ci); }
              else chBuf = chT;
            }
            cur = chBuf;
          }
        }
      }
      if (cur) out.push(cur);
      return out;
    };
    var wrapFs = 20;
    while (wrapFs >= 16) {
      ctx.font = "600 " + wrapFs + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
      var candWrap = [];
      for (var li = 0; li < chosenLines.length; li++) { candWrap = candWrap.concat(wrapSingleLine(chosenLines[li], innerMaxTextW)); }
      if ((candWrap.length * Math.round(wrapFs * 1.56)) <= (cardH - 56) || wrapFs <= 16) {
        fontSize = wrapFs;
        wrappedLines = candWrap;
        break;
      }
      wrapFs -= 1;
    }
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

/* [v217 ZERO-OVERWRITE]: Retired legacy generateAutoBhavImage() — single canonical owner: 08-covers-neuroai-reader.js */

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

/* [v217 ZERO-OVERWRITE]: Retired legacy extractYouTubeId() — single canonical owner: 11-auth-ota-admin-back.js */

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
  var finalMsg = (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.pipe === "function") ? window.KC_LIFECYCLE.pipe("showToast:text", String(msg || "")) : String(msg || "");
  t.textContent = finalMsg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(function() { t.classList.remove("show"); }, 2800);
}


// ==================== [v227 PLAY-SAFE LIVE REMOTE CONFIG ENGINE] ====================
window.kcGetRemoteConfig = function() {
  var raw = (window.state && state.settings && state.settings.remoteConfig && typeof state.settings.remoteConfig === "object")
    ? state.settings.remoteConfig
    : {};
  return {
    noticeActive: !!raw.noticeActive,
    noticeTitle: String(raw.noticeTitle || "").trim(),
    noticeText: String(raw.noticeText || "").trim(),
    noticeTone: (raw.noticeTone === "info" || raw.noticeTone === "warn") ? raw.noticeTone : "gold",
    noticeCtaLabel: String(raw.noticeCtaLabel || "").trim(),
    noticeCtaAction: String(raw.noticeCtaAction || "none").trim(),
    showStoryBar: raw.showStoryBar !== false,
    showSpotlight: raw.showSpotlight !== false,
    showCineCarousel: raw.showCineCarousel !== false,
    enableSwarSabha: raw.enableSwarSabha !== false,
    enableStudio: raw.enableStudio !== false,
    enableSocialCall: raw.enableSocialCall !== false,
    maintenanceBanner: String(raw.maintenanceBanner || "").trim(),
    minPlayVersionCode: Math.max(0, parseInt(raw.minPlayVersionCode || 0, 10) || 0),
    playUpdateRecommended: !!raw.playUpdateRecommended
  };
};

window.kcIsRemoteFeatureEnabled = function(featureKey) {
  var rc = window.kcGetRemoteConfig();
  if (rc[featureKey] !== false) return true;
  if (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) return true;
  var note = rc.maintenanceBanner || "🔧 यह सुविधा अभी रखरखाव (Maintenance) में है — कृपया कुछ देर बाद पुनः प्रयास करें।";
  if (typeof showToast === "function") showToast(note);
  return false;
};

window.kcDismissRemoteNotice = function() {
  try {
    var rc = window.kcGetRemoteConfig();
    var sig = rc.noticeTitle + "|" + rc.noticeText + "|" + rc.maintenanceBanner;
    sessionStorage.setItem("kc_rc_dismissed_sig_v1", sig);
  } catch (e) {}
  var slot = document.getElementById("kc-remote-notice-banner");
  if (slot) slot.innerHTML = "";
};

window.kcRunRemoteNoticeCta = function(actionKey) {
  var act = String(actionKey || "").trim();
  if (!act || act === "none") return;
  if (act === "swarsabha" && typeof window.openSwarSabhaLobby === "function") { window.openSwarSabhaLobby(); return; }
  if (act === "studio" && typeof openManchSub === "function") { openManchSub("studio"); return; }
  if (act === "kosh" && typeof window.openKavyaKoshTab === "function") { window.openKavyaKoshTab("poems"); return; }
  if (act === "events" && typeof openManchSub === "function") { openManchSub("events"); return; }
  if (act === "competition" && typeof openManchSub === "function") { openManchSub("competition"); return; }
  if (act === "play_update" && typeof window.kcCheckAppUpdateFromAbout === "function") { window.kcCheckAppUpdateFromAbout(); return; }
};

window.kcApplyRemoteConfigNow = function() {
  try {
    var rc = window.kcGetRemoteConfig();
    if (document.body) {
      document.body.classList.toggle("kc-rc-hide-story-bar", !rc.showStoryBar);
      document.body.classList.toggle("kc-rc-hide-spotlight", !rc.showSpotlight);
      document.body.classList.toggle("kc-rc-hide-cine-carousel", !rc.showCineCarousel);
    }
    var slot = document.getElementById("kc-remote-notice-banner");
    if (slot) {
      var showNotice = !!(rc.maintenanceBanner || (rc.noticeActive && (rc.noticeTitle || rc.noticeText)));
      var sig = rc.noticeTitle + "|" + rc.noticeText + "|" + rc.maintenanceBanner;
      var dismissed = "";
      try { dismissed = sessionStorage.getItem("kc_rc_dismissed_sig_v1") || ""; } catch (eD) {}
      if (!showNotice || (dismissed === sig && !rc.maintenanceBanner)) {
        if (slot.innerHTML) slot.innerHTML = "";
      } else {
        var tone = rc.maintenanceBanner ? "warn" : rc.noticeTone;
        var titleTxt = rc.maintenanceBanner ? "🔧 मंच रखरखाव सूचना" : (rc.noticeTitle || "📢 काव्य चौपाल सूचना");
        var bodyTxt = rc.maintenanceBanner || rc.noticeText;
        var ctaHtml = (rc.noticeCtaLabel && rc.noticeCtaAction && rc.noticeCtaAction !== "none")
          ? ('<button type="button" class="sm-btn" style="border-color:var(--gold); font-weight:800;" onclick="kcRunRemoteNoticeCta(\'' + window.kcEsc(rc.noticeCtaAction) + '\')">' + window.kcEsc(rc.noticeCtaLabel) + '</button>')
          : '';
        var dismissHtml = rc.maintenanceBanner ? '' : '<button type="button" class="sm-btn" style="padding:4px 8px;" aria-label="बंद करें" onclick="kcDismissRemoteNotice()">✕</button>';
        var html =
          '<div class="kc-rc-banner tone-' + tone + '">' +
            '<div class="kc-rc-banner-main">' +
              '<div class="kc-rc-banner-title">' + window.kcEsc(titleTxt) + '</div>' +
              (bodyTxt ? ('<div class="kc-rc-banner-text">' + window.kcEsc(bodyTxt) + '</div>') : '') +
            '</div>' +
            '<div class="kc-rc-banner-acts">' + ctaHtml + dismissHtml + '</div>' +
          '</div>';
        if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(slot, html);
        else if (slot.innerHTML !== html) slot.innerHTML = html;
      }
    }
    if (window.KC_PLAY_STORE_BUILD && typeof window.kcSyncPlayInAppUpdateFromRemoteConfig === "function") window.kcSyncPlayInAppUpdateFromRemoteConfig(rc);
  } catch (eRc) {}
};

function esc(str) { return window.kcEsc(str); }
function arg(str) { return encodeURIComponent(String(str || "")).split("'").join("%27"); }
function dec(str) { try { return decodeURIComponent(str); } catch (e) { return str; } }
function initials(name) { return (name || "क").trim().slice(0, 2); }
function formatTimeHi(ts) {
  var fallback = "";
  if (ts) { try { fallback = new Date(ts).toLocaleDateString("hi-IN", { day: "numeric", month: "short" }); } catch (e) {} }
  return (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.pipe === "function") ? window.KC_LIFECYCLE.pipe("formatTimeHi:pipe", fallback, { ts: ts }) : fallback;
}

function getAllGenres() {
  var set = new Set(DEFAULT_SETTINGS.genres || []);
  (state.settings.genres || []).forEach(function(g) { if (g) set.add(g.trim()); });
  state.poems.forEach(function(p) { if (p.genre) set.add(p.genre.trim()); });
  return Array.from(set);
}


// ==================== [v230 CANONICAL READER vs CREATOR PROFILE HELPERS] ====================
window.kcIsReaderProfile = function(person, poemCountHint) {
  if (!person || typeof person !== "object") return false;
  // [v233 PUBLISHED-POET INVARIANT]: Any member with >=1 published poem is ALWAYS a Creator, never a Reader!
  var effCnt = (typeof poemCountHint === "number")
    ? poemCountHint
    : ((typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(person, null).length : 0);
  if (effCnt > 0) return false;
  if (person.profileType === "reader") return true;
  if (person.profileType === "poet") return false;
  var occ = String(person.occupation || "").trim();
  if (occ === "साहित्य प्रेमी पाठक" || occ === "काव्य रसिक / श्रोता" || occ === "साहित्य विद्यार्थी" || occ === "समीक्षक / पाठक" || occ === "पाठक" || occ === "पंजीकृत सदस्य") {
    return true;
  }
  return false;
};

window.kcGetProfileTypeLabel = function(person, poemCountHint) {
  return window.kcIsReaderProfile(person, poemCountHint) ? "📖 साहित्य प्रेमी पाठक" : "✒️ रचनाकार / कवि";
};

// [v167 UNIFIED ZERO-DUPLICATE PROFILE MERGER]: Never overwrite rich profile fields with blank duplicates!
window.kcProfileRichnessScore = function(p) {
  if (!p || typeof p !== "object") return 0;
  var sc = 0;
  if (p.id && String(p.id).indexOf("auto_") !== 0) sc += 3;
  ["quote", "mainGenres", "education", "publications", "awards", "birth", "birthPlace", "occupation", "special", "bio", "photo", "city", "mobile", "ownerEmail"].forEach(function(k) {
    if (p[k] && String(p[k]).trim()) sc += 2;
  });
  if (Array.isArray(p.linkedEmails) && p.linkedEmails.length) sc += 2;
  return sc;
};

window.kcMergePoetProfileData = function(primary, secondary) {
  if (!primary && !secondary) return {};
  if (!secondary) return Object.assign({}, primary);
  if (!primary) return Object.assign({}, secondary);
  var out = Object.assign({}, primary);
  var textFields = ["name", "city", "birth", "death", "birthPlace", "education", "occupation", "mainGenres", "publications", "awards", "quote", "special", "bio", "socialLink", "mobile", "photo"];
  for (var i = 0; i < textFields.length; i++) {
    var k = textFields[i];
    if (k === "photo" && primary._photoExplicitlyCleared) continue;
    var v1 = (out[k] != null) ? String(out[k]).trim() : "";
    var v2 = (secondary[k] != null) ? String(secondary[k]).trim() : "";
    if (!v1 && v2) out[k] = secondary[k];
  }
  if (primary.profileType === "poet" || secondary.profileType === "poet") out.profileType = "poet";
  else if (primary.profileType === "reader" || secondary.profileType === "reader") out.profileType = "reader";
  if (!out.occupation && secondary.designation && String(secondary.designation).trim()) out.occupation = secondary.designation;
  if (!out.special && secondary.role && String(secondary.role).trim()) out.special = secondary.role;
  if (!out.birthPlaceObj && secondary.birthPlaceObj) out.birthPlaceObj = secondary.birthPlaceObj;
  if (!out.cityObj && secondary.cityObj) out.cityObj = secondary.cityObj;
  var ems = [];
  var addEm = function(e) { var c = String(e || "").toLowerCase().trim(); if (c && ems.indexOf(c) === -1) ems.push(c); };
  addEm(out.ownerEmail); addEm(out.email);
  if (Array.isArray(out.linkedEmails)) out.linkedEmails.forEach(addEm);
  addEm(secondary.ownerEmail); addEm(secondary.email);
  if (Array.isArray(secondary.linkedEmails)) secondary.linkedEmails.forEach(addEm);
  if (ems.length) {
    out.ownerEmail = out.ownerEmail ? String(out.ownerEmail).toLowerCase().trim() : ems[0];
    out.linkedEmails = ems.filter(function(x) { return x !== out.ownerEmail; });
  }
  out.views = Math.max(Number(out.views || 0), Number(secondary.views || 0));
  var j1 = Number(out.joinedAt || out.createdAt || 0);
  var j2 = Number(secondary.joinedAt || secondary.createdAt || 0);
  if (j1 && j2) out.joinedAt = Math.min(j1, j2);
  else if (!j1 && j2) out.joinedAt = j2;
  return out;
};

function getAllPoetObjects() {
  var list = [];
  var byNameKey = {};
  var byEmail = {};
  var normNm = function(s) {
    return (typeof window.kcNormPoetMatchStr === "function")
      ? window.kcNormPoetMatchStr(s)
      : String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  };
  var getEmails = function(p) {
    var arr = [];
    var pushE = function(e) { var c = String(e || "").toLowerCase().trim(); if (c && arr.indexOf(c) === -1) arr.push(c); };
    if (p) {
      pushE(p.ownerEmail); pushE(p.email);
      if (Array.isArray(p.linkedEmails)) p.linkedEmails.forEach(pushE);
    }
    return arr;
  };
  var emailsOverlapP = function(a, b) {
    for (var i = 0; i < a.length; i++) { if (b.indexOf(a[i]) !== -1) return true; }
    return false;
  };
  (state.poets || []).forEach(function(p) {
    if (!p || !String(p.name || "").trim()) return;
    var nk = normNm(p.name);
    var ems = getEmails(p);
    var existingIdx = -1;
    for (var ei = 0; ei < ems.length; ei++) {
      if (byEmail[ems[ei]] !== undefined) { existingIdx = byEmail[ems[ei]]; break; }
    }
    if (existingIdx === -1 && nk && byNameKey[nk] !== undefined) {
      var candPrev = list[byNameKey[nk]];
      var prevEms = getEmails(candPrev);
      // [v261 EMAIL-ISOLATION]: Never merge two same-named poets who have DIFFERENT registered emails!
      if (!(ems.length && prevEms.length && !emailsOverlapP(ems, prevEms))) {
        existingIdx = byNameKey[nk];
      }
    }
    if (existingIdx >= 0) {
      var prev = list[existingIdx];
      // [v261 LATEST-SAVED WINS]: Real cloud/edited profile (higher updatedAt or has email) ALWAYS beats stale/default seed!
      var uPrev = Number(prev.updatedAt || 0), uNew = Number(p.updatedAt || 0);
      var newWins = (uNew !== uPrev) ? (uNew > uPrev) : (window.kcProfileRichnessScore(p) > window.kcProfileRichnessScore(prev));
      var merged = newWins ? window.kcMergePoetProfileData(p, prev) : window.kcMergePoetProfileData(prev, p);
      merged.updatedAt = Math.max(uPrev, uNew);
      list[existingIdx] = merged;
      if (nk && byNameKey[nk] === undefined) byNameKey[nk] = existingIdx;
      getEmails(merged).forEach(function(em) { byEmail[em] = existingIdx; });
    } else {
      var idx = list.length;
      list.push(Object.assign({}, p));
      if (nk && byNameKey[nk] === undefined) byNameKey[nk] = idx;
      ems.forEach(function(em) { byEmail[em] = idx; });
    }
  });
  // Also merge any richer linked Admin fields into unified poet view (zero data split!)
  if (Array.isArray(state.admins) && state.admins.length) {
    for (var i = 0; i < list.length; i++) {
      var pt = list[i];
      var adm = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
      if (adm) list[i] = window.kcMergePoetProfileData(pt, adm);
    }
  }
  (state.poems || []).forEach(function(pm) {
    var nm = String((pm && pm.poet) || "").trim();
    var nk = normNm(nm);
    if (nm && nk && byNameKey[nk] === undefined) {
      var idxA = list.length;
      list.push({ id: "auto_" + nm, name: nm, city: "काव्य चौपाल रचनाकार", photo: "", bio: "काव्य चौपाल मंच के सम्मानित रचनाकार।" });
      byNameKey[nk] = idxA;
    }
  });
  return list;
}

function isViewsHiddenForPoetName(poetName) {
  var nm = (poetName || "").trim();
  if (!nm) return false;
  var pt = state.poets.find(function(x) { return (x.name || "").trim() === nm; });
  return !!(pt && pt.hideViews);
}

