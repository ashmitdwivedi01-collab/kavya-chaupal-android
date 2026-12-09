काव्य चौपाल v25.86 — मॉड्यूलर रॉयल नेटिव ऐप + हाइब्रिड ऑटो-अपडेटर (NativeRev 2586)
====================================================================================
1. www/ पूरा फ़ोल्डर (index.html + css/ + js/ + manifest.json + icon-512.png) -> GitHub के www/ फ़ोल्डर में अपलोड करें
2. .github/workflows/build-apk.yml + scripts/bundle-single-html.py + package.json -> GitHub में अपलोड कर Commit & Push करें
3. cloudflare-worker/worker.js -> Cloudflare Worker में पेस्ट कर Deploy करें (/apk-manifest व /ota-bundle दोनों सक्रिय!)

हाइब्रिड ऑटो-अपडेट कैसे काम करता है:
- छोटे सुधार (CSS/JS/UI/छंद/शब्दकोश): www/index.html में केवल KC_APP_VERSION और KC_BUILD_EPOCH बढ़ाएँ (KC_REQUIRED_NATIVE_REV वही रखें) -> ऐप में सीधे बैकग्राउंड लाइव OTA अपडेट स्वतः लागू हो जाएगा (बिना APK इंस्टॉल मांगे)।
- बड़े सुधार (Android अनुमतियाँ/नेटिव Java/आइकन): KC_REQUIRED_NATIVE_REV भी +1 बढ़ाएँ -> ऐप के अंदर ही APK डाउनलोड व सीधे इंस्टॉल का पॉपअप मिल जाएगा (बिना किसी बाहरी लिंक के)।
