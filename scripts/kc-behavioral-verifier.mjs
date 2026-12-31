#!/usr/bin/env node
/**
 * KAVYA CHAUPAL — PERMANENT RUNTIME BEHAVIORAL VERIFICATION ENGINE (v99+)
 * Actually executes the live production JS modules in a sandboxed Node.js VM to guarantee
 * that NO future fix ever breaks Tukant/Qafiya, Bilingual EN/Panchamakshar, Dates, or WebM Recording!
 *
 * Run locally or in CI:
 *   node scripts/kc-behavioral-verifier.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
const failures = [];

function assertOk(cond, msg) {
  if (cond) passed++;
  else failures.push(msg);
}

function readRel(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

/* ============================================================================
   SUITE 1: REAL RUNTIME BILINGUAL EN + CLASSICAL PANCHAMAKSHAR + TIMESTAMP SUITE
   ============================================================================ */
function runSuite1_I18nDatesPanchamakshar() {
  const ctxObj = {
    localStorage: { getItem: () => null, setItem: () => {} },
    addEventListener: () => {},
    document: {
      readyState: "complete",
      hidden: false,
      addEventListener: () => {},
      documentElement: { setAttribute: () => {} },
      getElementById: () => null,
      body: null
    },
    setTimeout: () => 0,
    clearTimeout: () => {},
    console
  };
  ctxObj.window = ctxObj;
  const ctx = vm.createContext(ctxObj);
  vm.runInContext(readRel("www/js/15-i18n-dates-orthography.js"), ctx);

  // 1A. Classical Panchamakshar transformations + Antahstha/Ushma & Loanword preservation
  const pCases = [
    ["हिंदी काव्य मंच पर संगीत और छंद का संदेश", "हिन्दी काव्य मञ्च पर सङ्गीत और छन्द का सन्देश"],
    ["कुंडलिया की पंक्तियाँ और तुकांत संपन्न हुए", "कुण्डलिया की पङ्क्तियाँ और तुकान्त सम्पन्न हुए"],
    ["बंद करें • तुरंत निमंत्रण भेजें • अंताक्षरी व श्रृंगार", "बन्द करें • तुरन्त निमन्त्रण भेजें • अन्त्याक्षरी व शृङ्गार"],
    ["श्रद्धांजलि • जयंती • लंबित संख्या • पसंद • केंद्र", "श्रद्धाञ्जलि • जयन्ती • लम्बित सङ्ख्या • पसन्द • केन्द्र"],
    ["संवाद संस्था संस्कृति संस्करण संसार संशोधन संवेदना अंश वंश सिंह", "संवाद संस्था संस्कृति संस्करण संसार संशोधन संवेदना अंश वंश सिंह"],
    ["रिकॉर्डिंग लिंक सिंक इंजन सेटिंग्स बैकग्राउंड कमेंट", "रिकॉर्डिंग लिंक सिंक इंजन सेटिंग्स बैकग्राउंड कमेंट"]
  ];
  for (const [inp, exp] of pCases) {
    const got = ctx.kcApplyPanchamaksharHi(inp);
    assertOk(got === exp, `Panchamakshar FAIL: "${inp}" -> "${got}" (expected "${exp}")`);
  }

  // 1C. [v142] Traditional Hindi Poetry Orthography (Panchamakshar + Chandrabindu + Protected Exceptions + Context-Aware हंस)
  const poetryOrthoCases = [
    ["सांप और दांव का खेल", "साँप और दाँव का खेल", "हिन्दी"],
    ["चांद, आंख, कांटा, दांत, पांच, पांव, गांव, छांव, आंगन", "चाँद, आँख, काँटा, दाँत, पाँच, पाँव, गाँव, छाँव, आँगन", "हिन्दी"],
    ["बूंदें गिरीं, बांसुरी गूंज उठी, मैं पहुंचकर हंसने लगा", "बूँदें गिरीं, बाँसुरी गूँज उठी, मैं पहुँचकर हँसने लगा", "हिन्दी"],
    ["सफेद हंस सरोवर में तैरा और बालक हंस पड़ा", "सफेद हंस सरोवर में तैरा और बालक हँस पड़ा", "हिन्दी"],
    ["बांधव ने बांध बांधकर सांपों और सांप्रदायिक विष से बचाया", "बान्धव ने बाँध बाँधकर साँपों और साम्प्रदायिक विष से बचाया", "हिन्दी"],
    ["मांगलिक कार्य में मांग, आंचलिक साहित्य में आंचल, कांचन महल में कांच", "माङ्गलिक कार्य में माँग, आञ्चलिक साहित्य में आँचल, काञ्चन महल में काँच", "हिन्दी"],
    ["पांचाली ने पांच दीप जलाए, सांसारिक मोह छोड़ गहरी सांस ली", "पाञ्चाली ने पाँच दीप जलाए, सांसारिक मोह छोड़ गहरी साँस ली", "हिन्दी"],
    ["मैं करूंगा, जाऊंगा, कहूंगा, दूंगा, लूंगा और लिखूंगा", "मैं करूँगा, जाऊँगा, कहूँगा, दूँगा, लूँगा और लिखूँगा", "हिन्दी"],
    ["गूंगा बालक और मेरे बांधवों का बांधव्य", "गूँगा बालक और मेरे बान्धवों का बान्धव्य", "हिन्दी"],
    ["प्रचंड ब्रह्मांड में अखंड आनंद, वसंत, सौंदर्य, श्रृंगार और रवींद्र", "प्रचण्ड ब्रह्माण्ड में अखण्ड आनन्द, वसन्त, सौन्दर्य, शृङ्गार और रवीन्द्र", "हिन्दी"],
    ["कविताएं लिखूं, नदियां गाएं, वहां जाऊं और कहूं", "कविताएँ लिखूँ, नदियाँ गाएँ, वहाँ जाऊँ और कहूँ", "हिन्दी"],
    ["नींद में गेंद खींच, सींच, ईंट, होंठ, सोंधी गोंद, भैंस और कैंची", "नींद में गेंद खींच, सींच, ईंट, होंठ, सोंधी गोंद, भैंस और कैंची", "हिन्दी"],
    ["संवाद, संसार, संस्था, संस्कृति, अंश, वंश, सिंह, संज्ञा, स्वयं एवं अहं", "संवाद, संसार, संस्था, संस्कृति, अंश, वंश, सिंह, संज्ञा, स्वयं एवं अहं", "हिन्दी"],
    ["बैंक लिंक सिंक कमेंट इंजन नंबर पेंट टेंट साउंड बैकग्राउंड कांट्रैक्ट", "बैंक लिंक सिंक कमेंट इंजन नंबर पेंट टेंट साउंड बैकग्राउंड कांट्रैक्ट", "हिन्दी"],
    ["मंज़िल मंज़ूर तंज़ और इंतज़ार", "मंज़िल मंज़ूर तंज़ और इन्तज़ार", "हिन्दी"],
    ["गीतां पठति, हिंदी छंदः, संबंधः, मंगलम्", "गीतां पठति, हिन्दी छन्दः, सम्बन्धः, मङ्गलम्", "संस्कृत"],
    ["शाम की मंदी रोशनी में जिंदगी", "शाम की मंदी रोशनी में जिंदगी", "उर्दू"],
    // [v270] Scholarly 7-Layer Philological Guarantees (Zero Tadbhav Corruption + Legacy Healing + Boundary-Safe हंस Disambiguation)
    ["दर्द को हंस के ज़माने से छुपाया, होश गंवाया, पा जाऊं, मंदिरों में धागे बांधे", "दर्द को हँस के ज़माने से छुपाया, होश गँवाया, पा जाऊँ, मन्दिरों में धागे बाँधे", "हिन्दी"],
    ["हंस दो, हंस दे, हंस-हंस कर हंसूंगा, पर राजहंस के पंख और सरोवर का हंस शांत है", "हँस दो, हँस दे, हँस-हँस कर हँसूँगा, पर राजहंस के पङ्ख और सरोवर का हंस शान्त है", "हिन्दी"],
    ["चूंकि हालांकि आंधी और बूंदाबांदी में चांदी, घुंघरू, अंखियां व अंगीठी", "चूँकि हालाँकि आँधी और बूँदाबाँदी में चाँदी, घुँघरू, अँखियाँ व अँगीठी", "हिन्दी"],
    ["फूंक मारकर मूंद ली आंखें, रुंधा गला, मांझी ने सांझा किया", "फूँक मारकर मूँद ली आँखें, रुँधा गला, माँझी ने साँझा किया", "हिन्दी"],
    ["संमिलित संमोहित संनिधि वांग्मय सातवां ग्यारहवां कुंवारा गंवार आंध्र चांद्र संजोग", "सम्मिलित सम्मोहित सन्निधि वाङ्मय सातवाँ ग्यारहवाँ कुँवारा गँवार आन्ध्र चान्द्र सञ्जोग", "हिन्दी"],
    ["चूङ्कि हालाङ्कि आन्धी चान्दी फूङ्क अङ्खियाँ बूँदाबान्दी वाङ्ग्मय", "चूँकि हालाँकि आँधी चाँदी फूँक अँखियाँ बूँदाबाँदी वाङ्मय", "हिन्दी"],
    ["बांग्ला साहित्य, जांबाज़ योद्धा और स्वाङ्ग सुरक्षित रहें", "बांग्ला साहित्य, जाँबाज़ योद्धा और स्वाङ्ग सुरक्षित रहें", "हिन्दी"]
  ];
  for (const [inp, exp, lng] of poetryOrthoCases) {
    const got = ctx.kcNormalizePoetryOrthographyHi(inp, lng, false);
    assertOk(got === exp, `PoetryOrtho [${lng}] FAIL: "${inp}" -> "${got}" (expected "${exp}")`);
  }

  // 1D. [v143] Scholarly Hindi Spelling Proofreader (Detection + Exact Whole-Word Fix + Ignore + Zero Poetic False-Positives)
  const spRes1 = ctx.kcAnalyzePoemSpelling(
    "कवित्री का आशिर्वाद",
    "शरस कवीता में उज्वल प्रकास और स्वास्थ का महत्वपुर्ण स्थान\nकिवता की दुनिया में आकााश खुला है\nप्रसंसा और क्योकि संबध में सुधार",
    "हिन्दी",
    "poem_test_spell_1"
  );
  const foundMap = Object.fromEntries(spRes1.map(x => [x.wrong, x.right]));
  assertOk(foundMap["कवित्री"] === "कवयित्री", "SpellProof FAIL: कवित्री -> कवयित्री");
  assertOk(foundMap["आशिर्वाद"] === "आशीर्वाद", "SpellProof FAIL: आशिर्वाद -> आशीर्वाद");
  assertOk(foundMap["शरस"] === "सरस", "SpellProof FAIL: शरस -> सरस");
  assertOk(foundMap["उज्वल"] === "उज्ज्वल", "SpellProof FAIL: उज्वल -> उज्ज्वल");
  assertOk(foundMap["प्रकास"] === "प्रकाश", "SpellProof FAIL: प्रकास -> प्रकाश");
  assertOk(foundMap["स्वास्थ"] === "स्वास्थ्य", "SpellProof FAIL: स्वास्थ -> स्वास्थ्य");
  assertOk(foundMap["महत्वपुर्ण"] === "महत्त्वपूर्ण", "SpellProof FAIL: महत्वपुर्ण -> महत्त्वपूर्ण");
  assertOk(foundMap["किवता"] === "कविता", "SpellProof FAIL: adjacent transposition किवता -> कविता");
  assertOk(foundMap["आकााश"] === "आकाश", "SpellProof FAIL: double matra आकााश -> आकाश");
  assertOk(foundMap["प्रसंसा"] === "प्रशंसा", "SpellProof FAIL: anusvara correction प्रसंसा -> प्रशंसा (infinite-loop guard!)");
  assertOk(foundMap["क्योकि"] === "क्योंकि", "SpellProof FAIL: anusvara correction क्योकि -> क्योंकि");
  assertOk(foundMap["संबध"] === "सम्बन्ध", "SpellProof FAIL: संबध -> सम्बन्ध");
  // [v158] Real-poem spelling errors reported in screenshots (सुचितामय, स्वेत, सम्यक, हंसावाहिनि, महासक्ति, प्रकासमय) + ZERO false positive on श्रोता!
  const realPoemIssues = ctx.kcAnalyzePoemSpelling("वर दो माता", "सुचितामय सद्भाव अमर दे\nसम्यक सम्भावना मुखर दे\nस्वेत वर्ण हे! हंसावाहिनि\nमहासक्ति और प्रकासमय पथ पर श्रोता बैठे हैं", "हिन्दी");
  const realMap = Object.fromEntries(realPoemIssues.map(x => [x.wrong, x.right]));
  assertOk(realMap["सुचितामय"] === "शुचितामय", "SpellProof [v158] FAIL: सुचितामय -> शुचितामय");
  assertOk(realMap["स्वेत"] === "श्वेत", "SpellProof [v158] FAIL: स्वेत -> श्वेत");
  assertOk(realMap["सम्यक"] === "सम्यक्", "SpellProof [v158] FAIL: सम्यक -> सम्यक्");
  assertOk(realMap["हंसावाहिनि"] === "हंसवाहिनी", "SpellProof [v158] FAIL: हंसावाहिनि -> हंसवाहिनी");
  assertOk(realMap["महासक्ति"] === "महाशक्ति", "SpellProof [v158] FAIL: compound महासक्ति -> महाशक्ति");
  assertOk(realMap["प्रकासमय"] === "प्रकाशमय", "SpellProof [v158] FAIL: compound प्रकासमय -> प्रकाशमय");
  assertOk(!realMap["श्रोता"], "SpellProof [v158] FALSE POSITIVE on valid word श्रोता!");
  // Zero false positives on valid Avadhi/Braj/Classical Hindi poetry!
  const spClean = ctx.kcAnalyzePoemSpelling(
    "सनेह और परदेस",
    "धीरे धीरे पल पल नयन बयन में बिरह की पीर है\nससि और नीर संग देस परदेस में प्रीत की रीत है",
    "हिन्दी",
    "poem_test_clean_2"
  );
  assertOk(spClean.length === 0, `SpellProof FALSE-POSITIVE on valid Avadhi/Braj poetry: ${JSON.stringify(spClean)}`);
  // Whole-word safe replacement MUST NOT corrupt longer words!
  assertOk(ctx.kcReplaceExactDevaWord("कवी ने कवीन्द्र को कविता सुनाई", "कवी", "कवि") === "कवि ने कवीन्द्र को कविता सुनाई",
    "SpellProof FAIL: kcReplaceExactDevaWord must never corrupt substrings inside longer words!");
  // 1E. [v148] Authoritative Trilingual Maha-Shabdakosh (Exact Meaning + Sanskrit + Hindi + Urdu!)
  const dictCtxObj = {
    localStorage: { getItem: () => null, setItem: () => {} },
    document: { getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {}, body: { appendChild: () => {} } },
    esc: (s) => String(s == null ? "" : s),
    encodeURIComponent, decodeURIComponent,
    state: { settings: {} },
    setTimeout: () => 0, clearTimeout: () => {}, console
  };
  dictCtxObj.window = dictCtxObj;
  const dCtx = vm.createContext(dictCtxObj);
  vm.runInContext(readRel("www/js/06-maha-shabdakosh.js"), dCtx);
  const vVid = dCtx.KC_MAHA_DICT_API.lookupLocal("विद्वान");
  assertOk(vVid && vVid.m && !vVid.m.includes("कवि, रचनाकार") && vVid.m.includes("ज्ञान"), "Dict FAIL: विद्वान must NOT show कवि meaning!");
  assertOk(vVid && Array.isArray(vVid.s) && vVid.s.length >= 3 && Array.isArray(vVid.h) && vVid.h.length >= 2 && Array.isArray(vVid.u) && vVid.u.includes("आलिम"),
    "Dict FAIL: विद्वान must include explicit Sanskrit, Hindi & Urdu (आलिम) equivalents!");
  const vAdu = dCtx.KC_MAHA_DICT_API.lookupLocal("अदू");
  assertOk(vAdu && vAdu.m.includes("दुश्मन") && Array.isArray(vAdu.s) && vAdu.s.includes("शत्रु") && Array.isArray(vAdu.h) && vAdu.h.length >= 2,
    "Dict FAIL: उर्दू शब्द अदू must show exact meaning + Sanskrit (शत्रु) + Hindi equivalents!");
  const vGuru = dCtx.KC_MAHA_DICT_API.lookupLocal("गुरु");
  assertOk(vGuru && !vGuru.m.includes("शायरी") && Array.isArray(vGuru.s) && vGuru.s.includes("आचार्य") && Array.isArray(vGuru.u) && vGuru.u.includes("उस्ताद"),
    "Dict FAIL: गुरु must show exact meaning + Sanskrit (आचार्य) + Urdu (उस्ताद)!");
  const vPrem = dCtx.KC_MAHA_DICT_API.lookupLocal("प्रेम");
  assertOk(vPrem && Array.isArray(vPrem.s) && vPrem.s.includes("प्रणय") && Array.isArray(vPrem.u) && vPrem.u.includes("इश्क़"),
    "Dict FAIL: प्रेम must show Sanskrit (प्रणय) + Urdu (इश्क़)!");
  const vCardHtml = dCtx.KC_MAHA_DICT_API.renderCardHTML(vVid);
  assertOk(vCardHtml.includes("संस्कृत में") && vCardHtml.includes("हिन्दी में") && vCardHtml.includes("उर्दू में") && vCardHtml.includes("विलोम"),
    "Dict FAIL: renderCardHTML must display explicit Sanskrit, Hindi, Urdu & Antonym sections!");
  // [v149] Verify V2/CURATED NEVER overwrite V148 Sanskrit `s` arrays on core words!
  for (const wCheck of ["प्रेम", "सूर्य", "हृदय", "जल", "शब", "सहर", "आकाश", "नदी", "हुस्न"]) {
    const eCheck = dCtx.KC_MAHA_DICT_API.lookupLocal(wCheck);
    assertOk(eCheck && eCheck._verifiedTrilingual && Array.isArray(eCheck.s) && eCheck.s.length >= 2 && Array.isArray(eCheck.u) && eCheck.u.length >= 1,
      `Dict [v149] FAIL: ${wCheck} lost verified trilingual Sanskrit/Urdu arrays!`);
  }
  const vUtt = dCtx.KC_MAHA_DICT_API.lookupLocal("उत्तिष्ठ");
  assertOk(vUtt && Array.isArray(vUtt.s) && vUtt.s.length >= 2, "Dict [v149] FAIL: HIGH_PRECISION उत्तिष्ठ missing Sanskrit array!");
  const vAkh = dCtx.KC_MAHA_DICT_API.lookupLocal("अखबार");
  assertOk(vAkh && vAkh.m.includes("समाचार") && !vAkh.m.includes("अल्जीरिया") && Array.isArray(vAkh.s) && vAkh.s.length >= 2, "Dict [v158] FAIL: अखबार must show समाचार-पत्र meaning (NOT Algeria!) + Sanskrit!");


  // 1B. Zero half-word Devanagari+Latin corruption across ALL index.html visible strings + tricky sentences
  const idxHtml = readRel("www/index.html")
    .split("<body>")[1]
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const uiNodes = [...new Set(
    [...idxHtml.matchAll(/>([^<]+)</g)]
      .map(m => m[1].trim())
      .filter(t => /[\u0900-\u097F]/.test(t))
  )];
  let corruptCount = 0;
  for (const txt of uiNodes) {
    const tr = ctx.kcTranslateUiToEn(txt);
    if (/[A-Za-z][\u0900-\u097F]|[\u0900-\u097F][A-Za-z]/.test(tr)) {
      corruptCount++;
      failures.push(`EN half-word corruption in index.html: "${txt}" -> "${tr}"`);
    }
  }
  assertOk(corruptCount === 0, `EN index.html half-word corruption count = ${corruptCount}`);

  const trickyEn = [
    ["प्रवाह एवं लय", false],
    ["दीपक और चाँदनी", false],
    ["कविताओं का संग्रह", false],
    ["शीर्षक और रचना भरें", false],
    ["पाबंद नज़्म", false],
    ["मुस्कान और आनंद", false],
    ["🚪 बाहर", "🚪 Leave"],
    ["👂 कान", "👂 Earpiece"],
    ["▶️ सुनें", "▶️ Play"],
    ["← वापस", "← Back"],
    ["💬 संवाद", "💬 Chat"],
    ["शब्द जहाँ संवाद बनें • भाव जहाँ उत्सव", "Where Words Spark Dialogue • Where Emotion Celebrates"],
    ["काव्य-मंच (सूत्रधार, सह-सूत्रधार व वाचक • 2)", "Poetry Stage (Host, Co-Host & Speakers • 2)"]
  ];
  for (const [inp, exp] of trickyEn) {
    const got = ctx.kcTranslateUiToEn(inp);
    assertOk(!/[A-Za-z][\u0900-\u097F]|[\u0900-\u097F][A-Za-z]/.test(got), `EN corruption on "${inp}" -> "${got}"`);
    if (typeof exp === "string") {
      assertOk(got === exp, `EN exact mismatch on "${inp}": got "${got}", expected "${exp}"`);
    } else {
      assertOk(!got.includes("More"), `EN ambiguous "More" leaked into "${inp}" -> "${got}"`);
    }
  }

  // 1C. Firestore Timestamp + ID fallback date resolvers (zero NaN!)
  const sampleMs = 1766480000000;
  assertOk(ctx.kcResolvePoemPubTs({ createdAt: { toMillis: () => sampleMs } }) === sampleMs, "Timestamp.toMillis() failed");
  assertOk(ctx.kcResolvePoemPubTs({ createdAt: { seconds: 1766480000 } }) === sampleMs, "Timestamp.seconds failed");
  assertOk(ctx.kcResolvePoemPubTs({ id: "poem_1766480000000" }) === sampleMs, "ID epoch fallback failed");
  assertOk(ctx.kcResolvePoetJoinTs({ name: "Test" }, [{ poet: "Test", createdAt: sampleMs }]) === sampleMs, "Poet first-poem join fallback failed");
  assertOk(ctx.kcFormatDateOnly(sampleMs, false).length > 4, "kcFormatDateOnly returned empty");
}

/* ============================================================================
   SUITE 2: REAL RUNTIME CLASSICAL HINDI & URDU TUKANT / QAFIYA SUITE (05-arooz)
   ============================================================================ */
function runSuite2_TukantQafiya() {
  const ctxObj = {
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    esc: (s) => String(s == null ? "" : s), kcEsc: (s) => String(s == null ? "" : s), showToast: () => {},
    encodeURIComponent, decodeURIComponent,
    addEventListener: () => {},
    document: {
      hidden: false,
      addEventListener: () => {},
      getElementById: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {} })
    },
    state: {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    console
  };
  ctxObj.window = ctxObj;
  const ctx = vm.createContext(ctxObj);
  vm.runInContext(readRel("www/js/05-arooz-taqti-and-guru.js"), ctx);

  assertOk(Boolean(ctx.KC_AROOZ_API && typeof ctx.KC_AROOZ_API.compareQafiya === "function"), "KC_AROOZ_API.compareQafiya not exported!");
  const cmp = ctx.KC_AROOZ_API.compareQafiya;

  const matrix = [
    // Muktak exact case (मिले/खिले/गिले vs मिले/ढले vs मिले/गिरे)
    ["मिले", "खिले", { isUrdu: false }, true, ""],
    ["मिले", "गिले", { isUrdu: false }, true, ""],
    ["मिले", "ढले",  { isUrdu: false }, false, "poorva_matra_dosh"],
    ["मिले", "ढले",  { isUrdu: true },  false, "poorva_matra_dosh"],
    ["मिले", "गिरे", { isUrdu: false }, false, "vyanjan_tuk_dosh"],
    ["मिले", "गिरे", { isUrdu: true, requireSharedCons: true }, false, "vyanjan_tuk_dosh"],
    // Non-greedy multi-syllable classical rhymes
    ["गुमान", "आसमान", { isUrdu: true },  true, ""],
    ["मान",   "अभिमान",{ isUrdu: false }, true, ""],
    ["बहार",  "विहार", { isUrdu: false }, true, ""],
    ["पुकार", "अधिकार",{ isUrdu: false }, true, ""],
    ["रात",   "बरात",  { isUrdu: false }, true, ""],
    ["गीत",   "संगीत", { isUrdu: false }, true, ""],
    ["रानी",  "महारानी",{ isUrdu: false }, true, ""],
    // Panchamakshar <-> Anusvara & यी/ई equivalence
    ["चंदा",  "बन्दा", { isUrdu: false }, true, ""],
    ["संत",   "पन्त",  { isUrdu: false }, true, ""],
    ["अंक",   "पङ्क",  { isUrdu: false }, true, ""],
    ["गई",    "नयी",   { isUrdu: false }, true, ""],
    // Ekakshari Hindi monosyllables
    ["हो",    "सो",    { isUrdu: false }, true, ""],
    ["पी",    "ली",    { isUrdu: false }, true, ""],
    ["की",    "दी",    { isUrdu: false }, true, ""],
    ["जा",    "गा",    { isUrdu: false }, true, ""],
    ["मैं",   "हैं",   { isUrdu: false }, true, ""],
    ["मैं",   "है",    { isUrdu: false }, false, "nasal_dosh"],
    ["की",    "कि",    { isUrdu: false }, false, "matra_tuk_dosh"],
    // Preceding vowel, short/long, conjunct Qaid, silent-schwa & Eeta
    ["नदी",   "सदी",   { isUrdu: false }, true, ""],
    ["नदी",   "वादी",  { isUrdu: false }, false, "poorva_matra_dosh"],
    ["दिन",   "दीन",   { isUrdu: false }, false, "poorva_matra_dosh"],
    ["कुल",   "कूल",   { isUrdu: false }, false, "poorva_matra_dosh"],
    ["चुनते", "सुनते", { isUrdu: false }, true, ""],
    ["चुनते", "बनते",  { isUrdu: false }, false, "poorva_matra_dosh"],
    ["लिखना", "रखना",  { isUrdu: false }, false, "poorva_matra_dosh"],
    ["कहते",  "चाहते", { isUrdu: false }, false, "poorva_matra_dosh"],
    ["सच्चे", "कच्चे", { isUrdu: false }, true, ""],
    ["सच्चे", "बचे",   { isUrdu: false }, false, "qaid_dosh"],
    ["पस्त",  "मस्त",  { isUrdu: true },  true, ""],
    ["पस्त",  "मत",    { isUrdu: true },  false, "qaid_dosh"],
    ["करना",  "मरना",  { isUrdu: false }, true, ""],
    ["करना",  "चलना",  { isUrdu: false }, false, "eeta_suffix_error"],
    ["सपना",  "अपना",  { isUrdu: false }, true, ""],
    ["सपना",  "रचना",  { isUrdu: false }, false, "eeta_suffix_error"],
    // Urdu Open-Ravi vs Hindi Strict
    ["ख़ुदा", "दवा",   { isUrdu: true },  true, ""],
    ["ख़ुदा", "दवा",   { isUrdu: false }, false, "vyanjan_tuk_dosh"],
    ["जहाँ",  "आसमाँ", { isUrdu: true },  true, ""],
    ["मिले",  "मिले",  { isUrdu: false }, true, "eeta"],
    // [v250] Classical Urdu Open-Ravi + Hindi श↔ष equivalence + Devanagari numeral safety
    ["वफ़ा",  "रास्ता",{ isUrdu: true },  true, ""],
    ["ख़ुशी", "दोस्ती",{ isUrdu: true },  true, ""],
    ["आँसू",  "ख़ुशबू",{ isUrdu: true },  true, ""],
    ["सदा",   "ख़ुदा", { isUrdu: true },  true, ""],
    ["देश",   "शेष",   { isUrdu: false }, true, ""],
    ["आशा",   "भाषा",  { isUrdu: false }, true, ""]
  ];

  for (const [w1, w2, opts, expOk, expDosh] of matrix) {
    const r = cmp(w1, w2, opts);
    assertOk(
      r && r.ok === expOk && (!expDosh || r.dosh === expDosh),
      `Tukant FAIL: "${w1}" vs "${w2}" (${JSON.stringify(opts)}) -> got ${JSON.stringify(r)}, expected ok=${expOk} dosh=${expDosh}`
    );
  }

  // Full 4-line Muktak analysis test: मिले / खिले / सवेरा / ढले MUST flag line 4!
  const muktakBad = ctx.kcAnalyzeTukantProV2541([
    "मन के आँगन में फूल मिले",
    "हर डाली पर नव पुष्प खिले",
    "सूरज लाया है नया सवेरा",
    "शाम हुई जब दिन यह ढले"
  ], "मुक्तक");
  assertOk(muktakBad.issues.length >= 1, `Muktak मिले/खिले/ढले MUST produce error, got issues=${JSON.stringify(muktakBad.issues)}`);

  const muktakGood = ctx.kcAnalyzeTukantProV2541([
    "मन के आँगन में फूल मिले",
    "हर डाली पर नव पुष्प खिले",
    "सूरज लाया है नया सवेरा",
    "मिट जाएँ सब मन के गिले"
  ], "मुक्तक");
  assertOk(muktakGood.issues.length === 0, `Valid Muktak मिले/खिले/गिले should have 0 issues, got ${JSON.stringify(muktakGood.issues)}`);
  // [v250] Ghazal with Radeef "है" where Line 3 (Ula) ALSO ends in "है" MUST NOT trigger false Husn-e-Matla / Qafiya error!
  const ghazalUlaHai = ctx.kcAnalyzeTukantProV2541([
    "दिल में बसा मेरा यार है",
    "जीवन में सच्चा प्यार है",
    "मौसम बड़ा ही सुहाना है",
    "आँगन में आई बहार है"
  ], "ग़ज़ल");
  assertOk(ghazalUlaHai.hasHusnEMatla === false && ghazalUlaHai.issues.length === 0, `Ghazal Ula ending in "है" must NOT false-trigger Husn-e-Matla/Qafiya error (got ${JSON.stringify(ghazalUlaHai)})`);

  // [v184 AROOZ & CHHAND UNIT TESTS]:
  const L = ctx.KC_AROOZ_API.LEX;
  for (const kw of ["आकर", "जाकर", "पाकर", "खोकर", "रोकर"]) {
    assertOk(JSON.stringify(L[kw]) === '["22"]', `AROOZ_LEX[${kw}] must be ["22"], got ${JSON.stringify(L[kw])}`);
  }
  assertOk(JSON.stringify(L["हँसना"]) === '["2d"]' && JSON.stringify(L["फँसना"]) === '["2d"]', "हँसना/फँसना must be ['2d']");
  assertOk(JSON.stringify(L["समझिए"]) === '["21d"]', "समझिए must be ['21d']");
  const maj = ctx.KC_AROOZ_API.BAHAR_BY_ID["rb_hazaj_musaddas_majboob"];
  assertOk(maj && maj.example.includes("बुलाती है मगर जाने का नईं"), "rb_hazaj_musaddas_majboob must have exact Rahat Indori sher");
  for (const lnM of maj.example.split("\n")) {
    const rM = ctx.KC_AROOZ_API.matchLine(ctx.KC_AROOZ_API.tokenizeLine(lnM), maj);
    assertOk(rM && rM.ok === true, `rb_hazaj_musaddas_majboob scansion failed for: ${lnM}`);
  }
  const missing90 = ctx.KC_AROOZ_API.BAHARS.filter(b => b.prio >= 90 && (!b.example || !b.example.includes("\n")));
  assertOk(missing90.length === 0, `prio>=90 Bahars missing 2-line examples: ${missing90.map(x => x.id).join(",")}`);
  const izFix = ctx.kcReplaceWordByExactSpan("दिल-ए-नादाँ तुझे हुआ क्या है", 0, "दिल", "मन");
  assertOk(izFix === "मन-ए-नादाँ तुझे हुआ क्या है", `Hyphenated izafat fix failed: ${izFix}`);
  const subSafe = ctx.kcReplaceWordByExactSpan("आसमान पर मान है मान का", 4, "मान", "शान");
  assertOk(subSafe === "आसमान पर मान है शान का", `Substring-safe span replace failed: ${subSafe}`);

  // 2C. [v258] Overlong Sakin 4-Tier & Arooz CVVC Parity (रास्ता, काश्मीर, आत्मा, आस्माँ)
  assertOk(
    Array.isArray(ctx.window.KC_AROOZ_API.AROOZ_LEX["रास्ता"]) && ctx.window.KC_AROOZ_API.AROOZ_LEX["रास्ता"][0] === "21d",
    "Suite 2C [v258]: AROOZ_LEX['रास्ता'] must prioritize 21d (with 2d Pingal fallback)"
  );
  assertOk(
    Array.isArray(ctx.window.KC_AROOZ_API.AROOZ_LEX["काश्मीर"]) && ctx.window.KC_AROOZ_API.AROOZ_LEX["काश्मीर"][0] === "2121",
    "Suite 2C [v258]: AROOZ_LEX['काश्मीर'] must prioritize 2121 (with 221 Pingal fallback)"
  );
  assertOk(
    Array.isArray(ctx.window.KC_AROOZ_API.AROOZ_LEX["आत्मा"]) && ctx.window.KC_AROOZ_API.AROOZ_LEX["आत्मा"][0] === "2d",
    "Suite 2C [v258]: AROOZ_LEX['आत्मा'] must stay pure Sanskrit Tatsam ['2d']"
  );
  assertOk(
    Array.isArray(ctx.window.KC_AROOZ_API.AROOZ_LEX["आस्माँ"]) && ctx.window.KC_AROOZ_API.AROOZ_LEX["आस्माँ"][0] === "21d",
    "Suite 2C [v258]: AROOZ_LEX['आस्माँ'] must prioritize 21d"
  );
}

/* ============================================================================
   SUITE 3: REAL RUNTIME WEBM BINARY FINALIZER SUITE (09-swarsabha)
   ============================================================================ */
async function runSuite3_WebmFinalizer() {
  const src09 = readRel("www/js/09b-swarsabha-state-recorder.js");
  const mFn = src09.match(/(  function kcFinalizeWebmBlob\(blob, fallbackDurMs\) \{[\s\S]*?\n  \})/);
  assertOk(Boolean(mFn), "Could not locate kcFinalizeWebmBlob in 09-swarsabha-and-engagement.js");
  if (!mFn) return;

  class MockBlob {
    constructor(parts, opts) {
      this.buf = Buffer.concat(parts.map(p =>
        Buffer.isBuffer(p) ? p : Buffer.from(p.buffer || p, p.byteOffset || 0, p.byteLength || p.length)
      ));
      this.type = (opts && opts.type) || "audio/webm";
    }
    async arrayBuffer() {
      return this.buf.buffer.slice(this.buf.byteOffset, this.buf.byteOffset + this.buf.byteLength);
    }
  }
  const ctx = vm.createContext({ Blob: MockBlob, console });
  vm.runInContext(mFn[1] + "\nthis.kcFinalizeWebmBlob = kcFinalizeWebmBlob;", ctx);

  // Build realistic Chromium MediaRecorder WebM (unknown Segment, Info without Duration, Tracks, 3 unknown-size Clusters = 15.12s)
  const ebml = Buffer.from([0x1a,0x45,0xdf,0xa3, 0x84, 0x42,0x86,0x81,0x01]);
  const segUnk = Buffer.from([0x18,0x53,0x80,0x67, 0x01,0xff,0xff,0xff,0xff,0xff,0xff,0xff]);
  const infoBody = Buffer.from([0x2a,0xd7,0xb1,0x83,0x0f,0x42,0x40, 0x4d,0x80,0x86,0x43,0x68,0x72,0x6f,0x6d,0x65]);
  const infoEl = Buffer.concat([Buffer.from([0x15,0x49,0xa9,0x66, 0x80 | infoBody.length]), infoBody]);
  const tracksEl = Buffer.from([0x16,0x54,0xae,0x6b, 0x86, 0xae,0x84, 0xd7,0x81,0x01,0x00]);
  const makeCluster = (tcMs, lastRelMs) => {
    const tcBuf = tcMs === 0 ? Buffer.from([0x00]) : (tcMs < 256 ? Buffer.from([tcMs]) : Buffer.from([(tcMs >> 8) & 0xff, tcMs & 0xff]));
    const tcEl = Buffer.concat([Buffer.from([0xe7, 0x80 | tcBuf.length]), tcBuf]);
    const blk1 = Buffer.from([0xa3, 0x88, 0x81, 0x00, 0x00, 0x80, 1,2,3,4]);
    const relHi = (lastRelMs >> 8) & 0xff, relLo = lastRelMs & 0xff;
    const blk2 = Buffer.from([0xa3, 0x88, 0x81, relHi, relLo, 0x80, 5,6,7,8]);
    return Buffer.concat([Buffer.from([0x1f,0x43,0xb6,0x75, 0x01,0xff,0xff,0xff,0xff,0xff,0xff,0xff]), tcEl, blk1, blk2]);
  };
  const rawWebm = Buffer.concat([ebml, segUnk, infoEl, tracksEl, makeCluster(0, 4980), makeCluster(5040, 4980), makeCluster(10080, 4980)]);
  const fixed = await ctx.kcFinalizeWebmBlob(new MockBlob([rawWebm], { type: "audio/webm;codecs=opus" }), 0);
  const out = fixed.buf;

  // Walk finalized EBML byte-for-byte to exact EOF
  const segPos = out.indexOf(Buffer.from([0x18,0x53,0x80,0x67]));
  let segSz = 0n;
  for (let i = 0; i < 8; i++) segSz = (segSz << 8n) | BigInt(i === 0 ? 0 : out[segPos + 4 + i]);
  const segStart = segPos + 12;
  assertOk(segStart + Number(segSz) === out.length, `WebM Segment size mismatch: ${segStart + Number(segSz)} !== ${out.length}`);

  const readV = (p) => {
    let b0 = out[p], m = 0x80, l = 1;
    while (l <= 8 && (b0 & m) === 0) { m >>= 1; l++; }
    let v = b0 & (m - 1);
    for (let k = 1; k < l; k++) v = v * 256 + out[p + k];
    return { v, l, unk: v === (Math.pow(2, 7 * l) - 1) };
  };
  let p = segStart;
  const counts = {}, posMap = {};
  while (p < out.length) {
    const b = out[p];
    const il = (b & 0x80) ? 1 : ((b & 0x40) ? 2 : ((b & 0x20) ? 3 : 4));
    const eid = out.subarray(p, p + il).toString("hex");
    if (!posMap[eid]) posMap[eid] = p - segStart;
    const sv = readV(p + il);
    assertOk(!sv.unk, `Unknown size left on element ${eid}`);
    counts[eid] = (counts[eid] || 0) + 1;
    p = p + il + sv.l + sv.v;
  }
  assertOk(p === out.length, "WebM EBML walk did not terminate at exact EOF");
  assertOk(counts["114d9b74"] === 1 && counts["1549a966"] === 1 && counts["1654ae6b"] === 1 && counts["1f43b675"] === 3 && counts["1c53bb6b"] === 1, `WebM element counts unexpected: ${JSON.stringify(counts)}`);

  const durIdx = out.indexOf(Buffer.from([0x44, 0x89, 0x88]), segStart + posMap["1549a966"]);
  assertOk(durIdx > 0, "Missing patched Duration (0x4489) in Info");
  const durMs = out.readDoubleBE(durIdx + 3);
  assertOk(Math.abs(durMs - 15120) < 5, `WebM patched duration expected ~15120ms, got ${durMs}ms`);

  // Verify idempotency (running finalizer twice returns identical blob untouched)
  const fixed2 = await ctx.kcFinalizeWebmBlob(fixed, 0);
  assertOk(fixed2.buf.length === out.length, "kcFinalizeWebmBlob is not idempotent!");

  // [v109] Verify comma-safe base64 extraction on `data:video/webm;codecs=vp8,opus;base64,...`!
  const s12 = readRel("www/js/12-rtc-calling-screenshare.js");
  const mExt = s12.match(/(  function kcExtractCleanBase64\(dUrl\) \{[\s\S]*?\n  \})/);
  assertOk(Boolean(mExt), "kcExtractCleanBase64 missing in 12-rtc-calling-screenshare.js");
  if (mExt) {
    const eCtx = vm.createContext({ String });
    vm.runInContext(mExt[1] + "\nthis.kcExtractCleanBase64 = kcExtractCleanBase64;", eCtx);
    const sampleB64 = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01]).toString("base64");
    const trickyDUrl = "data:video/webm;codecs=vp8,opus;base64," + sampleB64;
    const gotB64 = eCtx.kcExtractCleanBase64(trickyDUrl);
    assertOk(gotB64 === sampleB64, `Comma-in-codecs corrupted base64: got ${gotB64}, expected ${sampleB64}`);
  }
}


/* ============================================================================
   SUITE 4: PERMANENT POEM COVER PRIORITY & ZERO-REGRESSION LAW (v103+)
   ============================================================================ */
function runSuite4_PermanentCoverLaw() {
  const s01 = readRel("www/js/01a-core-cloud-state.js");
  const mPerm = s01.match(/(window\.kcGetPermanentCoverUrl = function\(poem\) \{[\s\S]*?\n\};)/);
  assertOk(Boolean(mPerm), "Could not locate kcGetPermanentCoverUrl in 01-core-app.js");
  if (mPerm) {
    const ctxObj = {};
    ctxObj.window = ctxObj;
    const ctx = vm.createContext(ctxObj);
    vm.runInContext(mPerm[1], ctx);
    const fn = ctx.kcGetPermanentCoverUrl;
    const permUrl = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/bhav-art/img/poem_123";
    // 1. Permanent https:// aiBhavImage MUST beat stale data:image/jpeg customCover!
    assertOk(fn({ customCover: "data:image/jpeg;base64," + "A".repeat(300), aiBhavImage: permUrl, bhavImage: "" }) === permUrl,
      "Permanent https:// aiBhavImage must beat stale data:image/jpeg customCover!");
    // 2. Dead blob: URL must NEVER be returned as a permanent cover!
    assertOk(fn({ customCover: "blob:https://localhost/dead-1", aiBhavImage: permUrl, bhavImage: "blob:https://localhost/dead-2" }) === permUrl,
      "Dead blob: URL must be ignored in favor of permanent https:// cover!");
    assertOk(fn({ customCover: "blob:https://localhost/dead-1", aiBhavImage: "", bhavImage: "data:image/svg+xml,<svg/>" }) === "",
      "Dead blob: and SVG fallback must return empty string!");
    // 3. Explicit custom https:// cover wins over aiBhavImage!
    const myCustom = "https://res.cloudinary.com/demo/image/upload/custom.jpg";
    assertOk(fn({ customCover: myCustom, aiBhavImage: permUrl }) === myCustom,
      "Custom https:// cover must take top priority!");
  }
}


/* ============================================================================
   SUITE 5: PRECISION SHABDAKOSH (06-maha-shabdakosh.js v190+)
   ============================================================================ */
function runSuite5_PrecisionShabdakosh() {
  const s06 = readRel("www/js/06-maha-shabdakosh.js");
  let lastHtml = "";
  const outBox = { get innerHTML() { return lastHtml; }, set innerHTML(v) { lastHtml = String(v || ""); } };
  const _escS5 = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const ctxObj = {
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    esc: _escS5, kcEsc: _escS5, showToast: () => {}, encodeURIComponent, decodeURIComponent,
    addEventListener: () => {},
    document: {
      readyState: "complete",
      getElementById: (id) => (id === "kc-dict-results-box" ? outBox : null),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      createElement: () => ({ style: {}, classList: { add: () => {}, remove: () => {} }, setAttribute: () => {}, appendChild: () => {} })
    },
    state: { poems: [], poets: [], currentUser: null },
    setTimeout: () => 0,
    clearTimeout: () => {},
    fetch: () => Promise.resolve({ ok: false, json: () => Promise.resolve(null) }),
    console
  };
  ctxObj.window = ctxObj;
  const ctx = vm.createContext(ctxObj);
  vm.runInContext(s06, ctx);
  assertOk(typeof ctx.runDictSearchNow === "function", "Suite 5: window.runDictSearchNow must be exported!");
  assertOk(Boolean(ctx.KC_MAHA_DICT_API && typeof ctx.KC_MAHA_DICT_API.lookupLocal === "function"), "Suite 5: KC_MAHA_DICT_API.lookupLocal missing!");
  if (ctx.KC_MAHA_DICT_API && typeof ctx.runDictSearchNow === "function") {
    const cases = [["उतिष्ठ", "उत्तिष्ठ"], ["कवित्री", "कवयित्री"], ["श्रृंगार", "शृङ्गार"]];
    for (const [q, expWord] of cases) {
      const hit = ctx.KC_MAHA_DICT_API.lookupLocal(q);
      assertOk(Boolean(hit && hit.word === expWord), `Suite 5 lookupLocal("${q}") expected "${expWord}", got "${hit && hit.word}"`);
      lastHtml = "";
      ctx.runDictSearchNow(q, false);
      assertOk(lastHtml.includes(expWord), `Suite 5 runDictSearchNow("${q}") must render "${expWord}" card!`);
    }
  }
}


/* ============================================================================
   SUITE 6: v205 HARDENING SUITE (i18n SKIP_SELECTOR + ZERO-FP SPELL + DICT OVERRIDE + AROOZ ORIG-LINE AUTOFIX)
   ============================================================================ */
function runSuite6_HardeningInvariants() {
  // 6A. Module 15 SKIP_SELECTOR & Zero-FP classical words (संकर, कैलास, कोसल, सन्मुख)
  const s15 = readRel("www/js/15-i18n-dates-orthography.js");
  for (const sel of [".kc-dict-meaning", ".kc-dict-syn-chip", ".kc-hof-name", ".kc-card-excerpt-teaser"]) {
    assertOk(s15.includes(sel), `Suite 6A: SKIP_SELECTOR in 15 must protect ${sel}!`);
  }
  const ctx15Obj = {
    localStorage: { getItem: () => null, setItem: () => {} },
    addEventListener: () => {},
    document: { readyState: "complete", hidden: false, addEventListener: () => {}, documentElement: { setAttribute: () => {} }, getElementById: () => null, body: null },
    setTimeout: () => 0, clearTimeout: () => {}, console
  };
  ctx15Obj.window = ctx15Obj;
  const ctx15 = vm.createContext(ctx15Obj);
  vm.runInContext(s15, ctx15);
  const classicSample = "संकर बीज, कैलास शिखर, कोसल राज्य और प्रभु के सन्मुख खड़ा हूँ।";
  const fpIssues = ctx15.kcAnalyzePoemSpelling("", classicSample, "हिन्दी", "suite6_fp_test") || [];
  assertOk(fpIssues.length === 0, `Suite 6B: Classical words (संकर, कैलास, कोसल, सन्मुख) must yield 0 spelling FPs (got ${JSON.stringify(fpIssues)})`);

  // 6C. Module 06 adminVerified override on verified DICT entry + forceOnline on HIGH_PRECISION_ENTRIES
  const s06 = readRel("www/js/06-maha-shabdakosh.js");
  let boxHtml6 = "";
  let fetchCalled6 = false;
  const outBox6 = { dataset: {}, get innerHTML() { return boxHtml6; }, set innerHTML(v) { boxHtml6 = String(v || ""); } };
  const _escS6 = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const ctx06Obj = {
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    esc: _escS6, kcEsc: _escS6, showToast: () => {}, encodeURIComponent, decodeURIComponent,
    addEventListener: () => {},
    document: {
      readyState: "complete",
      getElementById: (id) => (id === "kc-dict-results-box" ? outBox6 : null),
      querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {},
      createElement: () => ({ style: {}, classList: { add: () => {}, remove: () => {} }, setAttribute: () => {}, appendChild: () => {} })
    },
    state: { poems: [], poets: [], currentUser: null },
    setTimeout: () => 0, clearTimeout: () => {},
    fetch: () => { fetchCalled6 = true; return Promise.resolve({ ok: false, json: () => Promise.resolve(null) }); },
    console
  };
  ctx06Obj.window = ctx06Obj;
  const ctx06 = vm.createContext(ctx06Obj);
  vm.runInContext(s06, ctx06);
  ctx06.kcApplyCloudShabdakosh([{ word: "कवि", meaning: "एडमिन संशोधित अर्थ", origin: "सं", adminVerified: true }], true);
  const editedKavi = ctx06.KC_MAHA_DICT_API.lookupLocal("कवि");
  assertOk(Boolean(editedKavi && editedKavi.m === "एडमिन संशोधित अर्थ"), `Suite 6C1: adminVerified:true must override verified DICT entry (got "${editedKavi && editedKavi.m}")`);
  ctx06.runDictSearchNow("उत्तिष्ठ", true);
  assertOk(boxHtml6.includes("kc-dict-live-slot") || fetchCalled6, "Suite 6C2: runDictSearchNow(q, true) must allow forceOnline on HIGH_PRECISION_ENTRIES!");

  // 6D. Module 05 kcApplyAutoFixToLine exact origLineIndex (no shift when title + poet header present!)
  const s05 = readRel("www/js/05-arooz-taqti-and-guru.js");
  const mRep = s05.match(/(function kcReplaceWordByExactSpan\([\s\S]*?\n  \})/);
  const mFix = s05.match(/(window\.kcApplyAutoFixToLine = function\([\s\S]*?\n  \};)/);
  assertOk(Boolean(mRep && mFix), "Suite 6D: Could not extract kcApplyAutoFixToLine from 05-arooz-taqti-and-guru.js");
  if (mRep && mFix) {
    const mockTa = { value: "शीर्षक: चाँदनी रात\n— राहुल द्विवेदी 'स्मित'\n\nदिल में बहुत दर्द है यारो\nशाम सवेरे याद आती है" };
    const _mockAroozApi = {
      tokenizeLine: (lineStr) => {
        const orig = String(lineStr || "");
        const spans = [];
        const reTok = /[ऀ-ॿ\u0027\u2019~⌄]+/g;
        let m;
        while ((m = reTok.exec(orig)) !== null) {
          if (!/[ऀ-ॿ]/.test(m[0])) continue;
          spans.push({ start: m.index, end: m.index + m[0].length, raw: m[0], clean: m[0].replace(/[^ऀ-ॿ]/g, "") });
        }
        return { spans };
      }
    };
    const ctx05Obj = {
      API: _mockAroozApi,
      KC_AROOZ_API: _mockAroozApi,
      encodeURIComponent, decodeURIComponent,
      document: { getElementById: (id) => (id === "matra-textarea-input" ? mockTa : null) },
      state: { matraInput: mockTa.value },
      updateMatraResultsOnly: () => {},
      showToast: () => {}
    };
    ctx05Obj.window = ctx05Obj;
    const ctx05 = vm.createContext(ctx05Obj);
    vm.runInContext(mRep[1] + "\n" + mFix[1], ctx05);
    ctx05.kcApplyAutoFixToLine(0, 2, encodeURIComponent("बहुत"), encodeURIComponent("बड़ा"), 3);
    const outLines = mockTa.value.split("\n");
    assertOk(outLines[0] === "शीर्षक: चाँदनी रात" && outLines[3] === "दिल में बड़ा दर्द है यारो",
      `Suite 6D: kcApplyAutoFixToLine must patch exact origLineIndex=3 without touching title header (got line0="${outLines[0]}", line3="${outLines[3]}")`);
  }
}

await (async () => {
  runSuite1_I18nDatesPanchamakshar();
  runSuite2_TukantQafiya();
  await runSuite3_WebmFinalizer();
  runSuite4_PermanentCoverLaw();
  runSuite5_PrecisionShabdakosh();
  runSuite6_HardeningInvariants();
  if (failures.length) {
    console.error(`❌ KAVYA CHAUPAL BEHAVIORAL VERIFIER FAILED (${failures.length} failure(s), ${passed} passed):`);
    for (const f of failures) console.error("  - " + f);
    process.exit(1);
  }
  console.log(`✅ KAVYA CHAUPAL BEHAVIORAL VERIFIER PASSED ALL ${passed} RUNTIME TESTS (I18N/Panchamakshar + Tukant/Qafiya + WebM EBML Binary)!`);
})();
