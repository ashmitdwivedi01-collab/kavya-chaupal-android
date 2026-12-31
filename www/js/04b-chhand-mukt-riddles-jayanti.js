/* KAVYA CHAUPAL v1.0.2 — MODULE 04b: 24 MAAPNI-MUKT, CUSTOM CHHANDS, RIDDLES, JAYANTI & 12 GHANAKSHARI */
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
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderMatraPane:after", "04_v48_mukt_and_admin_btns", function() {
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
    }, 10);
  }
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
      poetObj = { id: "poet_" + _jNow0, ownerEmail: userEmail, name: autoNm, profileType: "poet", city: inlineCt || "भारत", occupation: "कवि", photo: "", bio: "", views: 0, joinedAt: _jNow0, createdAt: _jNow0, updatedAt: _jNow0 };
      state.poets.push(poetObj);
      if (typeof window.kcSaveOwnLocalProfileByEmail === "function") window.kcSaveOwnLocalProfileByEmail(userEmail, poetObj);
      saveLocalCache(true);
      cloudSaveDoc("poets", poetObj.id, poetObj);
    } else if (poetObj.profileType === "reader" || (typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(poetObj, 0))) {
      // [v230 SEAMLESS READER->CREATOR UPGRADE]: Publishing first poem promotes Reader profile to Creator without creating any duplicate!
      poetObj.profileType = "poet";
      if (!poetObj.occupation || poetObj.occupation === "साहित्य प्रेमी पाठक" || poetObj.occupation === "काव्य रसिक / श्रोता") poetObj.occupation = "कवि";
      poetObj.updatedAt = Date.now();
      if (typeof window.kcSaveOwnLocalProfileByEmail === "function") window.kcSaveOwnLocalProfileByEmail(userEmail, poetObj);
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
      thumbCover: (clearedPubCov || (pickedPubCov && pickedPubCov !== _exPermPub)) ? "" : ((existingPubPoem && existingPubPoem.thumbCover) || ""),
      _coverExplicitlyCleared: clearedPubCov,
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
          if (_pb) window.kcUploadToFreeMediaVault(_pb, "kavya_chaupal/covers", id + ".jpg").then(function(r){ if(r&&r.url){ item.customCover=r.url; item.bhavImage=r.url; item.aiBhavImage=r.url; item.thumbCover=""; item.coverLocked=true; cloudSaveDoc("poems", id, item).catch(function(){}); if (typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") setTimeout(function(){ window.kcAutoGenerateAndSaveThumbForPoem(item, r.url); }, 300); } else if (typeof kcPersistUploadedCoverToWorkerKv === "function") { kcPersistUploadedCoverToWorkerKv(id, pickedPubCov, item); } }).catch(function(){ if (typeof kcPersistUploadedCoverToWorkerKv === "function") kcPersistUploadedCoverToWorkerKv(id, pickedPubCov, item); });
        } else if (pickedPubCov && pickedPubCov.indexOf("https://") === 0 && typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") {
          setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(item, pickedPubCov); }, 350);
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
    var rawTypeSel = ((document.getElementById("sub-poet-profile-type") || { value: "" }).value || state._submitProfileTypeDraft || "poet").trim();
    var pubPoemsCntS = (existingPub && typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(existingPub, null).length : 0;
    var finalProfileType = (rawTypeSel === "reader" && pubPoemsCntS === 0) ? "reader" : "poet";
    var isReaderSave = (finalProfileType === "reader");

    var item = Object.assign({}, existingPub || {}, {
      id: id,
      ownerEmail: userEmail,
      name: name,
      profileType: finalProfileType,
      birthPlace: isReaderSave ? ((existingPub && existingPub.birthPlace) || "") : (birthLoc.formatted || (existingPub && existingPub.birthPlace) || ""),
      birthPlaceObj: isReaderSave ? ((existingPub && existingPub.birthPlaceObj) || null) : ((birthLoc.obj && birthLoc.obj.city) ? birthLoc.obj : ((existingPub && existingPub.birthPlaceObj) || null)),
      city: currLoc.formatted || (existingPub && existingPub.city) || city,
      cityObj: (currLoc.obj && currLoc.obj.city) ? currLoc.obj : ((existingPub && existingPub.cityObj) || null),
      mobile: (((document.getElementById("sub-poet-mobile") || { value: "" }).value || "").trim() || (existingPub && existingPub.mobile) || ""),
      birth: (((document.getElementById("sub-poet-birth") || { value: "" }).value || "").trim() || (existingPub && existingPub.birth) || ""),
      death: isReaderSave ? "" : (((document.getElementById("sub-poet-death") || { value: "" }).value || "").trim() || (existingPub && existingPub.death) || ""),
      education: isReaderSave ? ((existingPub && existingPub.education) || "") : (((document.getElementById("sub-poet-edu") || { value: "" }).value || "").trim() || (existingPub && existingPub.education) || ""),
      occupation: (((document.getElementById("sub-poet-occ") || { value: "" }).value || "").trim() || (isReaderSave ? "साहित्य प्रेमी पाठक" : ((existingPub && existingPub.occupation) || "कवि"))),
      mainGenres: (readMultiGenreSelectorValue("sub-poet") || (existingPub && existingPub.mainGenres) || ""),
      publications: isReaderSave ? "" : (((document.getElementById("sub-poet-pubs") || { value: "" }).value || "").trim() || (existingPub && existingPub.publications) || ""),
      awards: isReaderSave ? "" : (((document.getElementById("sub-poet-awards") || { value: "" }).value || "").trim() || (existingPub && existingPub.awards) || ""),
      quote: isReaderSave ? "" : (((document.getElementById("sub-poet-quote") || { value: "" }).value || "").trim() || (existingPub && existingPub.quote) || ""),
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
    state._submitProfileTypeDraft = "";
    state._submitProfileFormDraft = null;
    state.submitTab = isReaderSave ? "poet" : "poem";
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
          isReaderSave
            ? (existingPub ? ("पाठक प्रोफ़ाइल अपडेट हुई: " + name) : ("नए साहित्य प्रेमी पाठक जुड़े: " + name))
            : (existingPub ? ("रचनाकार प्रोफ़ाइल अपडेट हुई: " + name) : ("नए रचनाकार जुड़े: " + name)),
          (item.occupation || (isReaderSave ? "साहित्य प्रेमी पाठक" : "रचनाकार")) + " • " + city,
          "poet_profile",
          name,
          ""
        );
        state.submitSuccessMsg = isReaderSave
          ? (name + " जी, आपकी पाठक प्रोफ़ाइल काव्य चौपाल पर सहेजी जा चुकी है 📖✨ अब आप रचनाएँ पढ़ सकते हैं, कवियों को फ़ॉलो कर सकते हैं और स्वर-सभा में जुड़ सकते हैं।")
          : (name + " जी, आपकी रचनाकार प्रोफ़ाइल क्लाउड पर स्थायी रूप से प्रकाशित हो चुकी है 🎉 अब आप सीधे अपनी रचना पोस्ट कर सकते हैं।");
        showToast(isReaderSave ? "☁️ पाठक प्रोफ़ाइल सहेजी गई 📖✨" : "☁️ रचनाकार प्रोफ़ाइल प्रकाशित हुई 🎉");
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

  /* [v217 ZERO-OVERWRITE]: Retired dead window.poemCard wrapper (poemCardHTML builds admin edit button natively in 08) */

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

  // [v171 KC_LIFECYCLE] Admin Quick-Edit & Author Glossary hooks (zero monkey-patching!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderPoetsDirectory:after", "poets_dir_admin_edit", function() {
      injectAdminEditButtonsOnPoetCards("poets-dir-grid");
    }, 20);
    window.KC_LIFECYCLE.register("renderKavyaKoshTab:after", "kosh_poets_admin_edit", function() {
      injectAdminEditButtonsOnPoetCards("kosh-poets-grid");
    }, 10);
    window.KC_LIFECYCLE.register("renderPoetDetail:after", "poet_detail_admin_edit", function(ctx) {
      if (!canAdminQuickEdit() || !ctx || !ctx.poetName) return;
      var det = document.getElementById("poet-detail-view");
      if (!det || det.querySelector(".kc-admin-profile-edit-btn")) return;
      var hero = det.querySelector(".profile-hero");
      if (!hero) return;
      var row = document.createElement("div");
      row.style.cssText = "margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;";
      row.innerHTML = "<button type=\"button\" class=\"action-btn gold kc-admin-profile-edit-btn\" style=\"padding:7px 14px; font-size:12.5px;\" onclick=\"adminQuickEditPoet(dec('" + arg(ctx.poetName) + "'))\">👑 एडमिन: यह प्रोफ़ाइल एडिट करें</button>";
      hero.appendChild(row);
    }, 10);
    window.KC_LIFECYCLE.register("openReader:after", "reader_admin_edit_and_glossary", function(ctx) {
      var p = (ctx && ctx.poem) || (state.poems || []).find(function(x) { return x.id === (ctx && ctx.poemId); });
      var body = document.getElementById("reader-body");
      if (!p || !body) return;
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
    }, 30);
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
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderDailyJayantiCorner:after");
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

  /* [v212 CLEAN ARCH]: Retired dead v13.0 author-vidha wrappers (superseded by canonical v13.60 orchestrator) */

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
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderMatraPane:after", "04_v51_ghanakshari_select", function() {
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
    }, 20);
  }
})();
