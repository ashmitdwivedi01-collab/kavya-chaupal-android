# Auto-extracted from .github/workflows/build-apk.yml Step 6 (keeps workflow YAML tiny & fast!)
import os, re, glob, shutil, base64, json

TARGET_SHA1_HEX = "f4af4edeb82a6ffff20e5f7625e74ed917257d44"

# A) ALWAYS place the exact fixed kavya-debug.keystore into BOTH android/app/ and ~/.android/
assert os.path.exists("kavya-debug.keystore"), "ERROR: kavya-debug.keystore missing from repository!"
ks_bytes = open("kavya-debug.keystore", "rb").read()
os.makedirs(os.path.expanduser("~/.android"), exist_ok=True)
with open(os.path.expanduser("~/.android/debug.keystore"), "wb") as f:
  f.write(ks_bytes)
with open("android/app/kavya-debug.keystore", "wb") as f:
  f.write(ks_bytes)
print("Locked fixed kavya-debug.keystore into android/app/kavya-debug.keystore & ~/.android/debug.keystore")

# B) Configure Android 16 (API 36), AGP 8.9.1 & Gradle 8.11.1 (Google Play 2026 Mandatory Standard!)
vars_gradle = "android/variables.gradle"
if os.path.exists(vars_gradle):
  with open(vars_gradle, "r", encoding="utf-8") as vf:
      vtxt = vf.read()
  vtxt_new = re.sub(r'minSdkVersion\s*=\s*\d+', 'minSdkVersion = 24', vtxt)
  vtxt_new = re.sub(r'compileSdkVersion\s*=\s*\d+', 'compileSdkVersion = 36', vtxt_new)
  vtxt_new = re.sub(r'targetSdkVersion\s*=\s*\d+', 'targetSdkVersion = 36', vtxt_new)
  with open(vars_gradle, "w", encoding="utf-8") as vf:
      vf.write(vtxt_new)
  print("Updated android/variables.gradle -> minSdkVersion = 24, compileSdkVersion = 36, targetSdkVersion = 36 (Android 16 Play Ready)")

root_gradle = "android/build.gradle"
if os.path.exists(root_gradle):
  with open(root_gradle, "r", encoding="utf-8") as rgf:
      rtxt = rgf.read()
  rtxt = re.sub(r"com\.android\.tools\.build:gradle:[0-9.]+", "com.android.tools.build:gradle:8.9.1", rtxt)
  rtxt = re.sub(r"com\.google\.gms:google-services:[0-9.]+", "com.google.gms:google-services:4.4.2", rtxt)
  g_mirror = 'maven { url "https://maven-central.storage-download.googleapis.com/maven2/" }'
  if "maven-central.storage-download.googleapis.com" not in rtxt:
      rtxt = re.sub(r"(repositories\s*\{\s*)", r"\1" + g_mirror + "\n        ", rtxt)
  with open(root_gradle, "w", encoding="utf-8") as rgf:
      rgf.write(rtxt)
  # Also add global Gradle init script so subprojects & plugin repos NEVER hit Maven Central 429!
  init_d = os.path.expanduser("~/.gradle/init.d")
  os.makedirs(init_d, exist_ok=True)
  with open(os.path.join(init_d, "kc-maven-mirror.gradle"), "w", encoding="utf-8") as igf:
      igf.write(
          'allprojects {\n'
          '    buildscript { repositories { maven { url = uri("https://maven-central.storage-download.googleapis.com/maven2/") } } }\n'
          '    repositories { maven { url = uri("https://maven-central.storage-download.googleapis.com/maven2/") } }\n'
          '}\n'
      )
  print("Upgraded android/build.gradle -> AGP 8.9.1 + google-services 4.4.2")

wrap_props = "android/gradle/wrapper/gradle-wrapper.properties"
if os.path.exists(wrap_props):
  with open(wrap_props, "r", encoding="utf-8") as wpf:
      wtxt = wpf.read()
  wtxt = re.sub(r"gradle-[0-9.]+-(?:all|bin)\.zip", "gradle-8.11.1-all.zip", wtxt)
  with open(wrap_props, "w", encoding="utf-8") as wpf:
      wpf.write(wtxt)
  print("Upgraded Gradle Wrapper -> gradle-8.11.1-all.zip")

g_props = "android/gradle.properties"
g_lines = open(g_props, "r", encoding="utf-8").read() if os.path.exists(g_props) else ""
if "android.suppressUnsupportedCompileSdk" not in g_lines:
  g_lines = g_lines.rstrip() + "\nandroid.suppressUnsupportedCompileSdk=36\n"
if "org.gradle.jvmargs" not in g_lines:
  g_lines = g_lines.rstrip() + "\norg.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\n"
with open(g_props, "w", encoding="utf-8") as gpf:
  gpf.write(g_lines)

# C) Explicitly bind signingConfigs.debug + Firebase BOM 33.5.1 in android/app/build.gradle
app_gradle = "android/app/build.gradle"
if os.path.exists(app_gradle):
  with open(app_gradle, "r", encoding="utf-8") as gf:
      gtxt = gf.read()
  if "kavya-debug.keystore" not in gtxt and "buildTypes {" in gtxt:
      signing_block = (
          "    signingConfigs {\n"
          "        debug {\n"
          "            storeFile file('kavya-debug.keystore')\n"
          "            storePassword 'android'\n"
          "            keyAlias 'androiddebugkey'\n"
          "            keyPassword 'android'\n"
          "            enableV1Signing = true\n"
          "            enableV2Signing = true\n"
          "        }\n"
          "    }\n"
          "    buildTypes {"
      )
      gtxt = gtxt.replace("buildTypes {", signing_block, 1)
      print("Bound explicit signingConfigs.debug -> kavya-debug.keystore in android/app/build.gradle")
  if "com.google.firebase:firebase-bom" not in gtxt:
      gtxt = gtxt.replace(
          "dependencies {",
          "dependencies {\n    implementation platform('com.google.firebase:firebase-bom:33.5.1')\n    implementation 'com.google.firebase:firebase-messaging'",
          1
      )
      print("Added unified Firebase BOM 33.5.1 + firebase-messaging to android/app/build.gradle")
  elif "com.google.firebase:firebase-messaging" not in gtxt:
      gtxt = gtxt.replace(
          "implementation platform('com.google.firebase:firebase-bom:33.5.1')",
          "implementation platform('com.google.firebase:firebase-bom:33.5.1')\n    implementation 'com.google.firebase:firebase-messaging'",
          1
      )
      print("Added firebase-messaging dependency to android/app/build.gradle")
  # Dynamically sync Android versionCode & versionName from www/index.html
  try:
      _h_src = open("www/index.html", "r", encoding="utf-8").read()
      _mv = re.search(r'KC_APP_VERSION\s*=\s*["\']([^"\']+)["\']', _h_src)
      _mvc = re.search(r'KC_ANDROID_VERSION_CODE\s*=\s*(\d+)', _h_src)
      _app_v = _mv.group(1) if _mv else "1.0.0"
      _v_nums = re.findall(r'\d+', _app_v)
      _v_code = int(_mvc.group(1)) if _mvc else ((int(_v_nums[0]) * 10000 + (int(_v_nums[1]) if len(_v_nums) > 1 else 0) * 100 + (int(_v_nums[2]) if len(_v_nums) > 2 else 0)) if _v_nums else 1)
      gtxt = re.sub(r'versionCode\s+\d+', f'versionCode {_v_code}', gtxt, count=1)
      gtxt = re.sub(r'versionName\s+"[^"]*"', f'versionName "{_app_v}"', gtxt, count=1)
      print(f"Synced Android versionCode={_v_code}, versionName={_app_v}")
  except Exception as _vex:
      print("Version sync notice:", _vex)
  if "proguard-android.txt" in gtxt:
      gtxt = gtxt.replace("proguard-android.txt", "proguard-android-optimize.txt")
      print("Upgraded proguard-android.txt -> proguard-android-optimize.txt (AGP 8.9+ compliance)")
  for _sub_g in glob.glob("node_modules/@capacitor*/**/build.gradle", recursive=True):
      try:
          _stxt = open(_sub_g, "r", encoding="utf-8").read()
          if "proguard-android.txt" in _stxt:
              open(_sub_g, "w", encoding="utf-8").write(_stxt.replace("proguard-android.txt", "proguard-android-optimize.txt"))
              print(f"Upgraded plugin {_sub_g} -> proguard-android-optimize.txt")
      except Exception:
          pass
  if "debugSymbolLevel" not in gtxt and "buildTypes {" in gtxt:
      bt_pos = gtxt.index("buildTypes {")
      gtxt = gtxt[:bt_pos] + re.sub(r'(release\s*\{)', r"\1\n            ndk {\n                debugSymbolLevel 'FULL'\n            }", gtxt[bt_pos:], count=1)
      print("Enabled FULL native debug symbols in release buildType (eliminates Play Console warning)")
  if "useLegacyPackaging" not in gtxt and "buildTypes {" in gtxt:
      gtxt = gtxt.replace(
          "buildTypes {",
          "packaging {\n        jniLibs {\n            useLegacyPackaging = false\n        }\n    }\n    buildTypes {",
          1
      )
      print("Enabled 16 KB Page-Size ELF alignment packaging { jniLibs { useLegacyPackaging = false } }!")
  with open(app_gradle, "w", encoding="utf-8") as gf:
      gf.write(gtxt)

# D) Configure AndroidManifest permissions & FCM default channel
manifest_path = "android/app/src/main/AndroidManifest.xml"
with open(manifest_path, "r", encoding="utf-8") as f:
  xml = f.read()

perms = [
  "android.permission.INTERNET",
  "android.permission.ACCESS_NETWORK_STATE",
  "android.permission.CAMERA",
  "android.permission.RECORD_AUDIO",
  "android.permission.MODIFY_AUDIO_SETTINGS",
  "android.permission.POST_NOTIFICATIONS",
  "android.permission.VIBRATE",
  "android.permission.WAKE_LOCK",
  "android.permission.USE_FULL_SCREEN_INTENT",
  "android.permission.FOREGROUND_SERVICE",
  "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
  "android.permission.FOREGROUND_SERVICE_MICROPHONE",
  "android.permission.FOREGROUND_SERVICE_CAMERA",
  "android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
  "android.permission.REQUEST_INSTALL_PACKAGES"
]
add_lines = []
for p in perms:
  if p not in xml:
      add_lines.append(f'    <uses-permission android:name="{p}" />')
if add_lines:
  xml = xml.replace("<application", "\n".join(add_lines) + "\n\n    <application", 1)

# Optional hardware features (prevents Google Play from excluding tablets/Chromebooks without rear camera!)
opt_features = [
  '    <uses-feature android:name="android.hardware.camera" android:required="false" />',
  '    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />',
  '    <uses-feature android:name="android.hardware.microphone" android:required="false" />'
]
feat_lines = [fl for fl in opt_features if fl.split('"')[1] not in xml]
if feat_lines:
  xml = xml.replace("<application", "\n".join(feat_lines) + "\n\n    <application", 1)

if 'xmlns:tools=' not in xml:
  xml = xml.replace('<manifest', '<manifest xmlns:tools="http://schemas.android.com/tools"', 1)

fcm_components = (
  '        <meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="kc_high_alerts_v3" />\n'
  '        <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_stat_kavya" />\n'
  '        <service android:name="com.capacitorjs.plugins.pushnotifications.MessagingService" tools:node="remove" />\n'
  '        <activity android:name=".IncomingCallActivity" android:exported="false" android:launchMode="singleTop" android:excludeFromRecents="true" android:showWhenLocked="true" android:turnScreenOn="true" android:screenOrientation="portrait" android:theme="@style/AppTheme.NoActionBar" />\n'
  '        <service android:name=".KavyaIncomingCallService" android:exported="false" android:foregroundServiceType="shortService|mediaPlayback" />\n'
  '        <service android:name=".KavyaOngoingCallService" android:exported="false" android:foregroundServiceType="microphone|camera|mediaPlayback" />\n'
  '        <activity android:name=".KavyaRtmpLiveActivity" android:exported="false" android:launchMode="singleTop" android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|screenLayout|uiMode" android:theme="@style/AppTheme.NoActionBar" />\n'
  '        <service android:name=".KavyaRtmpLiveService" android:exported="false" android:foregroundServiceType="camera|microphone" />\n'
  '        <receiver android:name=".KavyaCallActionReceiver" android:exported="false" />\n'
  '        <service android:name=".KavyaFirebaseMessagingService" android:exported="false" android:directBootAware="true">\n'
  '            <intent-filter android:priority="1000">\n'
  '                <action android:name="com.google.firebase.MESSAGING_EVENT" />\n'
  '            </intent-filter>\n'
  '        </service>'
)
if "KavyaFirebaseMessagingService" not in xml:
  xml = xml.replace("</application>", fcm_components + "\n    </application>", 1)

# Lock MainActivity specifically to Portrait by default; Studio unlocks rotation via KCAndroidOrientation JS bridge!
def _kc_patch_main_activity(m):
  tag = m.group(1)
  if 'android:screenOrientation=' in tag:
      tag = re.sub(r'android:screenOrientation="[^"]*"', 'android:screenOrientation="portrait"', tag, count=1)
  else:
      tag += ' android:screenOrientation="portrait"'
  if 'android:launchMode=' in tag:
      tag = re.sub(r'android:launchMode="[^"]*"', 'android:launchMode="singleTask"', tag, count=1)
  else:
      tag += ' android:launchMode="singleTask"'
  if 'android:supportsPictureInPicture=' not in tag:
      tag += ' android:supportsPictureInPicture="true"'
  if 'android:resizeableActivity=' not in tag:
      tag += ' android:resizeableActivity="true"'
  if 'android:configChanges=' in tag:
      tag = re.sub(r'android:configChanges="[^"]*"', 'android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|density|fontScale"', tag, count=1)
  else:
      tag += ' android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|density|fontScale"'
  return tag + m.group(2)
xml = re.sub(r'(<activity\b[^>]*MainActivity[^>]*)(>)', _kc_patch_main_activity, xml, count=1)

if 'android:allowBackup="true"' in xml:
  xml = xml.replace('android:allowBackup="true"', 'android:allowBackup="false"', 1)
if 'android:usesCleartextTraffic=' in xml:
  xml = re.sub(r'android:usesCleartextTraffic="[^"]*"', 'android:usesCleartextTraffic="false"', xml, count=1)
else:
  xml = xml.replace('<application', '<application android:usesCleartextTraffic="false"', 1)
if 'android:networkSecurityConfig=' not in xml:
  xml = xml.replace('<application', '<application android:networkSecurityConfig="@xml/network_security_config"', 1)
os.makedirs('android/app/src/main/res/xml', exist_ok=True)
with open('android/app/src/main/res/xml/network_security_config.xml', 'w', encoding='utf-8') as nscf:
  nscf.write('<?xml version="1.0" encoding="utf-8"?>\n<network-security-config>\n    <base-config cleartextTrafficPermitted="false">\n        <trust-anchors>\n            <certificates src="system" />\n        </trust-anchors>\n    </base-config>\n</network-security-config>\n')
print('Installed HTTPS-Only network_security_config.xml (Google Play Security Standard)!')
if 'kavyachaupal' not in xml or 'pathPrefix="/open"' not in xml:
  deeplink_filters = (
      '\n            <!-- Google Play Verified Android App Links (Auto-Open App Directly!) -->\n'
      '            <intent-filter android:autoVerify="true">\n'
      '                <action android:name="android.intent.action.VIEW" />\n'
      '                <category android:name="android.intent.category.DEFAULT" />\n'
      '                <category android:name="android.intent.category.BROWSABLE" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/open" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/p/" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/s/" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/poet/" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/v/" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/b/" />\n'
      '                <data android:scheme="https" android:host="kavya-chaupal-push.ashmitdwivedi01.workers.dev" android:pathPrefix="/e/" />\n'
      '            </intent-filter>\n'
      '            <!-- Custom URI Scheme Fallback (WhatsApp / FB / Chrome Intent) -->\n'
      '            <intent-filter>\n'
      '                <action android:name="android.intent.action.VIEW" />\n'
      '                <category android:name="android.intent.category.DEFAULT" />\n'
      '                <category android:name="android.intent.category.BROWSABLE" />\n'
      '                <data android:scheme="kavyachaupal" android:host="open" />\n'
      '            </intent-filter>\n'
  )
  xml = re.sub(r'(<activity\b[^>]*MainActivity[^>]*>.*?)(</activity>)', lambda m: m.group(1) + deeplink_filters + m.group(2), xml, count=1, flags=re.S)
  print("Injected Android App Links (autoVerify=true) + kavyachaupal:// Deep Link filters into MainActivity!")
with open(manifest_path, "w", encoding="utf-8") as f:
  f.write(xml)

# D1b) Ensure FileProvider paths allow in-app APK self-updates cleanly on Android 7-15
fp_dir = "android/app/src/main/res/xml"
os.makedirs(fp_dir, exist_ok=True)
fp_path = os.path.join(fp_dir, "file_paths.xml")
if os.path.exists(fp_path):
  fp_txt = open(fp_path, "r", encoding="utf-8").read()
  if ("kc_apk_updates" not in fp_txt or "external-files-path" not in fp_txt) and "</paths>" in fp_txt:
      _ins_fp = ""
      if "external-files-path" not in fp_txt:
          _ins_fp += '    <external-files-path name="my_ext_files" path="." />\n'
      if "kc_apk_updates" not in fp_txt:
          _ins_fp += '    <cache-path name="kc_apk_updates" path="kc_apk_updates/" />\n    <files-path name="kc_apk_files" path="kc_apk_updates/" />\n'
      fp_txt = fp_txt.replace("</paths>", _ins_fp + "</paths>", 1)
      with open(fp_path, "w", encoding="utf-8") as fpf:
          fpf.write(fp_txt)
else:
  with open(fp_path, "w", encoding="utf-8") as fpf:
      fpf.write(
          '<?xml version="1.0" encoding="utf-8"?>\n'
          '<paths xmlns:android="http://schemas.android.com/apk/res/android">\n'
          '    <external-path name="my_images" path="." />\n'
          '    <external-files-path name="my_ext_files" path="." />\n'
          '    <cache-path name="my_cache_images" path="." />\n'
          '    <cache-path name="kc_apk_updates" path="kc_apk_updates/" />\n'
          '    <files-path name="kc_apk_files" path="kc_apk_updates/" />\n'
          '</paths>\n'
      )
print("Verified FileProvider file_paths.xml for direct In-App APK updates!")

# D2) Inject Horizontal-Only Orientation Bridge + Zero-White-Screen Warm Background into MainActivity.java
main_act = "android/app/src/main/java/com/kavyachaupal/app/MainActivity.java"
if os.path.exists(main_act):
  _dyn_apk_epoch = 1801400000000
  _dyn_native_rev = 100
  try:
      _h_dyn = open("www/index.html", "r", encoding="utf-8").read()
      _m_ep_d = re.search(r'KC_BUILD_EPOCH\s*=\s*(\d+)', _h_dyn)
      _m_nr_d = re.search(r'KC_REQUIRED_NATIVE_REV\s*=\s*(\d+)', _h_dyn)
      if _m_ep_d: _dyn_apk_epoch = int(_m_ep_d.group(1))
      if _m_nr_d: _dyn_native_rev = int(_m_nr_d.group(1))
      print(f"Dynamically synced MainActivity.java -> KC_APK_BUILD_EPOCH={_dyn_apk_epoch}, KC_NATIVE_REV={_dyn_native_rev}")
  except Exception as _dex:
      print("Dynamic MainActivity version notice:", _dex)
  # [v212 CLEAN ARCH]: Load Direct MainActivity from real standalone Java file (zero 1,700-line Python string array!)
  _direct_ma_tpl = "native-src/direct/MainActivity.java"
  if not os.path.exists(_direct_ma_tpl):
      raise SystemExit(f"ERROR: {_direct_ma_tpl} missing from repository!")
  _ma_src = open(_direct_ma_tpl, "r", encoding="utf-8").read()
  _ma_src = re.sub(r"(KC_APK_BUILD_EPOCH\s*=\s*)\d+L", lambda m: m.group(1) + str(_dyn_apk_epoch) + "L", _ma_src, count=1)
  _ma_src = re.sub(r"(KC_NATIVE_REV\s*=\s*)\d+", lambda m: m.group(1) + str(_dyn_native_rev), _ma_src, count=1)
  with open(main_act, "w", encoding="utf-8") as jf:
      jf.write(_ma_src)
  print("Installed Horizontal-Only KCAndroidOrientation + Zero-White-Screen MainActivity.java!")

# D3) Install Native Native High-Priority Incoming Call Ringing, Lockscreen UI & FCM Service
pkg_dir = "android/app/src/main/java/com/kavyachaupal/app"
os.makedirs(pkg_dir, exist_ok=True)
native_src_dir = "native-src/android/java"
if not os.path.isdir(native_src_dir):
    raise SystemExit("ERROR: native-src/android/java directory missing!")
java_files = sorted(f for f in os.listdir(native_src_dir) if f.endswith(".java"))
if len(java_files) < 12:
    raise SystemExit(f"ERROR: Expected >=12 native Java files, found {len(java_files)}")
# [v197 STEP D3 DUPLICATE-CLASS GUARD]: Abort immediately if any *_2.java or duplicate public class exists!
_seen_pub_classes = {}
for fname in java_files:
    if fname.endswith("_2.java"):
        raise SystemExit(f"ERROR: Duplicate native Java file detected: {native_src_dir}/{fname}")
    _jtxt = open(os.path.join(native_src_dir, fname), "r", encoding="utf-8").read()
    for _cm in re.finditer(r"\bpublic\s+class\s+([A-Za-z_][A-Za-z0-9_]*)", _jtxt):
        _cn = _cm.group(1)
        if _cn in _seen_pub_classes:
            raise SystemExit(f"ERROR: Duplicate public class {_cn} in {fname} and {_seen_pub_classes[_cn]}!")
        _seen_pub_classes[_cn] = fname
for fname in java_files:
    shutil.copy2(os.path.join(native_src_dir, fname), os.path.join(pkg_dir, fname))
print(f"Installed {len(java_files)} native Java classes from native-src/android/java/!")
# E) Smart google-services*.json picker: score ALL matching files and pick the one with SHA-1 + Web Client ID!
gs_cands = sorted(set(glob.glob("google-services*.json") + glob.glob("**/google-services*.json", recursive=True)))
gs_cands = [p for p in gs_cands if not p.startswith("android/") and not p.startswith("node_modules/")]

best_gs = None
best_score = -1
best_has_sha1 = False
best_has_web = False
best_web_id = ""

for cand in gs_cands:
  try:
      with open(cand, "r", encoding="utf-8") as gf:
          gdata = json.load(gf)
      has_sha1 = False
      has_web = False
      web_id = ""
      for cl in gdata.get("client", []):
          for oc in cl.get("oauth_client", []):
              if oc.get("client_type") == 3 and oc.get("client_id"):
                  has_web = True
                  web_id = oc.get("client_id")
              ai = oc.get("android_info") or {}
              ch = str(ai.get("certificate_hash") or "").lower().replace(":", "")
              if ch == TARGET_SHA1_HEX:
                  has_sha1 = True
      score = (100 if has_sha1 else 0) + (50 if has_web else 0) + (1 if cand == "google-services.json" else 0)
      print(f"Scanned {cand}: has_sha1={has_sha1}, has_web_client_id={has_web}, score={score}")
      if score > best_score:
          best_score = score
          best_gs = cand
          best_has_sha1 = has_sha1
          best_has_web = has_web
          best_web_id = web_id
  except Exception as ex:
      print(f"Skipping invalid {cand}:", ex)

if best_gs:
  shutil.copy(best_gs, "android/app/google-services.json")
  print(f"Selected {best_gs} -> android/app/google-services.json | SHA1_OK={best_has_sha1} | WEB_CLIENT_OK={best_has_web}")
  if best_web_id:
      print("Google Web Client ID:", best_web_id)
  if not best_has_sha1 or not best_has_web:
      print("CRITICAL WARNING: Your google-services.json in GitHub is OLD and does NOT contain SHA-1 f4:af:4e:... or Web Client ID! Re-download google-services.json from Firebase Console and replace it in GitHub root.")
else:
  print("CRITICAL WARNING: No google-services.json found in repository!")

# F) Safe FirebaseAuthentication config (skipNativeAuth=true prevents startup crash)
if os.path.exists("capacitor.config.json"):
  with open("capacitor.config.json", "r", encoding="utf-8") as cf:
      cap_cfg = json.load(cf)
  fb_cfg = cap_cfg.setdefault("plugins", {}).setdefault("FirebaseAuthentication", {})
  fb_cfg["skipNativeAuth"] = True
  fb_cfg["providers"] = ["google.com"] if best_has_web else []
  print("capacitor.config.json FirebaseAuthentication:", fb_cfg)
  with open("capacitor.config.json", "w", encoding="utf-8") as cf:
      json.dump(cap_cfg, cf, indent=2, ensure_ascii=False)

# G) Add zero-crash try/catch guard inside FirebaseAuthenticationPlugin.load()
plugin_java = "node_modules/@capacitor-firebase/authentication/android/src/main/java/io/capawesome/capacitorjs/plugins/firebase/authentication/FirebaseAuthenticationPlugin.java"
if os.path.exists(plugin_java):
  with open(plugin_java, "r", encoding="utf-8") as pf:
      jtxt = pf.read()
  if "KC_SAFE_LOAD_GUARD" not in jtxt:
      m_load = re.search(r'public\s+void\s+load\s*\(\s*\)\s*\{', jtxt)
      if m_load:
          start_brace = m_load.end() - 1
          depth = 0
          end_brace = -1
          for idx in range(start_brace, len(jtxt)):
              if jtxt[idx] == '{':
                  depth += 1
              elif jtxt[idx] == '}':
                  depth -= 1
                  if depth == 0:
                      end_brace = idx
                      break
          if end_brace > start_brace:
              body = jtxt[start_brace + 1:end_brace]
              guarded = (
                  "\n        // KC_SAFE_LOAD_GUARD\n"
                  "        try {\n" + body + "\n"
                  "        } catch (Throwable kcLoadErr) {\n"
                  "            android.util.Log.e(\"KC_FB_AUTH\", \"Safe load guard caught error\", kcLoadErr);\n"
                  "        }\n    "
              )
              jtxt = jtxt[:start_brace + 1] + guarded + jtxt[end_brace:]
              with open(plugin_java, "w", encoding="utf-8") as pf:
                  pf.write(jtxt)
              print("Patched FirebaseAuthenticationPlugin.load() with zero-crash guard!")

# H) Install official 512x512 Kavya Chaupal PNG icon (Modular-Safe: reads www/icon-512.png first!)
raw_png = None
if os.path.exists("www/icon-512.png") and os.path.getsize("www/icon-512.png") > 1000:
  with open("www/icon-512.png", "rb") as pf:
    raw_png = pf.read()
else:
  with open("www/index.html", "r", encoding="utf-8") as f:
    html_txt = f.read()
  m = re.search(r'data:image/png;base64,([A-Za-z0-9+/=]{1000,})', html_txt)
  if m:
    raw_png = base64.b64decode(m.group(1))
if raw_png:
  if raw_png[:8] != b'\x89PNG\r\n\x1a\n':
      try:
          from PIL import Image
          import io as _io
          _im = Image.open(_io.BytesIO(raw_png)).convert("RGBA")
          _pb = _io.BytesIO()
          _im.save(_pb, format="PNG", optimize=True)
          raw_png = _pb.getvalue()
      except Exception as _pe:
          print("PNG conversion notice:", _pe)
  res_root = "android/app/src/main/res"
  for anydpi in ["mipmap-anydpi-v26", "mipmap-anydpi"]:
      d = os.path.join(res_root, anydpi)
      if os.path.exists(d):
          shutil.rmtree(d)
  density_sizes = {"mipmap-mdpi": 48, "mipmap-hdpi": 72, "mipmap-xhdpi": 96, "mipmap-xxhdpi": 144, "mipmap-xxxhdpi": 192, "drawable": 512}
  for folder, px in density_sizes.items():
      target_dir = os.path.join(res_root, folder)
      os.makedirs(target_dir, exist_ok=True)
      out_bytes_icon = raw_png
      try:
          from PIL import Image
          import io as _io2
          _im2 = Image.open(_io2.BytesIO(raw_png)).convert("RGBA").resize((px, px), Image.LANCZOS)
          _pb2 = _io2.BytesIO()
          _im2.save(_pb2, format="PNG", optimize=True)
          out_bytes_icon = _pb2.getvalue()
      except Exception:
          out_bytes_icon = raw_png
      for fname in ["ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"]:
          with open(os.path.join(target_dir, fname), "wb") as out_f:
              out_f.write(out_bytes_icon)
  with open("www/icon-512.png", "wb") as pwa_f:
      pwa_f.write(raw_png)
  print("Installed official Kavya Chaupal PNG icon across all Android densities + www/icon-512.png!")
  # [v192 MONOCHROME STATUS-BAR ICON]: Crisp white vector diya/nib icon for Android status bar notifications!
  stat_dir = os.path.join(res_root, "drawable")
  os.makedirs(stat_dir, exist_ok=True)
  stat_xml = (
      '<?xml version="1.0" encoding="utf-8"?>\n'
      '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">\n'
      '    <path android:fillColor="#FFFFFFFF" android:pathData="M12,2C10.4,4.4 9.5,6.3 9.5,8C9.5,9.5 10.6,10.7 12,10.7C13.4,10.7 14.5,9.5 14.5,8C14.5,6.3 13.6,4.4 12,2ZM4,13C4.8,17.2 8,20 12,20C16,20 19.2,17.2 20,13L12,15.2L4,13ZM9,21L15,21L14.2,22.5L9.8,22.5Z" />\n'
      '</vector>\n'
  )
  with open(os.path.join(stat_dir, "ic_stat_kavya.xml"), "w", encoding="utf-8") as st_f:
      st_f.write(stat_xml)
  print("Installed monochrome status-bar vector icon: res/drawable/ic_stat_kavya.xml!")

# G2) Native Zero-White-Flash Royal Maroon Launch Background in styles.xml (eliminates Android cold-boot white screen!)
styles_xml_path = "android/app/src/main/res/values/styles.xml"
if os.path.exists(styles_xml_path):
    st_xml = open(styles_xml_path, "r", encoding="utf-8").read()
    if "#3B070E" not in st_xml:
        # [v205 API 35/36 EDGE-TO-EDGE]: Keep #3B070E windowBackground without deprecated statusBarColor/navigationBarColor!
        st_xml = re.sub(
            r'(<style\s+name="AppTheme\.NoActionBarLaunch"[^>]*>)(.*?)(</style>)',
            r'\1\n        <item name="android:background">#3B070E</item>\n        <item name="android:windowBackground">#3B070E</item>\n    \3',
            st_xml,
            flags=re.S
        )
        st_xml = re.sub(
            r'(<style\s+name="AppTheme\.NoActionBar"[^>]*>)',
            r'\1\n        <item name="android:windowBackground">#3B070E</item>',
            st_xml,
            count=1
        )
        with open(styles_xml_path, "w", encoding="utf-8") as sf_out:
            sf_out.write(st_xml)
        print("Installed Native Zero-White-Flash Royal Maroon windowBackground in styles.xml!")
