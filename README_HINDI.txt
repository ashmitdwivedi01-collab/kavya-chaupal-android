=== काव्य चौपाल Android ऐप (v16.89 — ऐप के अंदर सुरक्षित Google लॉगिन + पूर्ण ऑडिटेड संस्करण) ===

1. ऐप के अंदर सीधे Google से लॉगिन (बिना Chrome खोले) चालू करने के लिए 1 बार का Firebase सेटअप:
   - Firebase Console (https://console.firebase.google.com) → kavya-chaupal प्रोजेक्ट खोलें।
   - Project Settings (⚙️) → Your apps → Android ऐप (com.kavyachaupal.app) चुनें।
   - "Add fingerprint" दबाएँ और यह स्थायी SHA-1 पेस्ट करके Save करें:
     SHA-1:   F4:AF:4E:DE:B8:2A:6F:FF:F2:0E:5F:76:25:E7:4E:D9:17:25:7D:44
     SHA-256: FD:47:26:6E:D2:0E:3C:64:15:37:38:9E:45:19:F0:29:82:00:77:57:ED:3F:60:E1:A1:6F:4C:71:0B:47:14:1D
   - वहीं से अपडेटेड `google-services.json` डाउनलोड करें।

2. GitHub रिपॉजिटरी (`kavya-chaupal-android`) में ये फ़ाइलें अपलोड/अपडेट करें:
   - `www/index.html`
   - `package.json`
   - `capacitor.config.json`
   - `.github/workflows/build-apk.yml`
   - `kavya-debug.keystore` (रिपॉजिटरी के मुख्य/root फोल्डर में)
   - नई डाउनलोड की हुई `google-services.json` (रिपॉजिटरी के मुख्य/root फोल्डर में)

3. GitHub Actions में `KavyaChaupal-v16.89-APK` बिल्ड होने पर एक बार इंस्टॉल कर लें।
   - इसके बाद हर यूज़र अपने फ़ोन में सीधे ऐप के अंदर Google खाते या ईमेल-पासवर्ड से सुरक्षित लॉगिन कर सकेगा।
   - स्थायी `kavya-debug.keystore` के कारण भविष्य के हर अपडेट में SHA-1 कभी नहीं बदलेगा।
