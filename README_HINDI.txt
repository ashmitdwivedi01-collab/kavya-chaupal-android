=== काव्य चौपाल Android ऐप (v16.90 — Startup Crash Fix + Native Google Sign-In) ===

v16.89 में स्टार्टअप पर "keeps stopping" क्रैश रोकने के लिए ये 4 पक्के सुधार किए गए हैं:
1. capacitor.config.json में `skipNativeAuth: true` — स्टार्टअप पर FirebaseAuth.getInstance() क्रैश बंद।
2. android/app/build.gradle में एकीकृत Firebase BOM 33.5.1 — PushNotifications और FirebaseAuthentication का वर्ज़न टकराव खत्म।
3. build-apk.yml में `google-services*.json` ऑटो-डिटेक्शन और `default_web_client_id` सुरक्षा जाँच।
4. FirebaseAuthenticationPlugin.load() में ज़ीरो-क्रैश try/catch सुरक्षा।

GitHub रिपॉजिटरी (`kavya-chaupal-android`) में अपडेट करें:
- `www/index.html`
- `package.json`
- `capacitor.config.json`
- `.github/workflows/build-apk.yml`
(और `kavya-debug.keystore` तथा `google-services.json` पहले की तरह मुख्य फ़ोल्डर में रहें।)
