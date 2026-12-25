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
      _v_code = int(_mvc.group(1)) if _mvc else (1 if _app_v == "1.0.0" else (int(_v_nums[0]) * 100 + (int(_v_nums[1]) if len(_v_nums) > 1 else 0) if _v_nums else 1))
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
  '        <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@mipmap/ic_launcher" />\n'
  '        <service android:name="com.capacitorjs.plugins.pushnotifications.MessagingService" tools:node="remove" />\n'
  '        <activity android:name=".IncomingCallActivity" android:exported="false" android:launchMode="singleTop" android:excludeFromRecents="true" android:showWhenLocked="true" android:turnScreenOn="true" android:screenOrientation="portrait" android:theme="@style/AppTheme.NoActionBar" />\n'
  '        <service android:name=".KavyaIncomingCallService" android:exported="false" android:foregroundServiceType="shortService|mediaPlayback" />\n'
  '        <service android:name=".KavyaOngoingCallService" android:exported="false" android:foregroundServiceType="microphone|camera" />\n'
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
  if "kc_apk_updates" not in fp_txt and "</paths>" in fp_txt:
      fp_txt = fp_txt.replace(
          "</paths>",
          '    <cache-path name="kc_apk_updates" path="kc_apk_updates/" />\n'
          '    <files-path name="kc_apk_files" path="kc_apk_updates/" />\n</paths>',
          1
      )
      with open(fp_path, "w", encoding="utf-8") as fpf:
          fpf.write(fp_txt)
else:
  with open(fp_path, "w", encoding="utf-8") as fpf:
      fpf.write(
          '<?xml version="1.0" encoding="utf-8"?>\n'
          '<paths xmlns:android="http://schemas.android.com/apk/res/android">\n'
          '    <external-path name="my_images" path="." />\n'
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
  java_lines = [
      "package com.kavyachaupal.app;",
      "",
      "import android.content.ContentValues;",
      "import android.Manifest;",
      "import android.app.NotificationManager;",
      "import android.app.PictureInPictureParams;",
      "import android.content.res.Configuration;",
      "import android.util.Rational;",
      "import android.content.ComponentName;",
      "import android.content.Intent;",
      "import android.content.SharedPreferences;",
      "import android.content.pm.ActivityInfo;",
      "import android.content.pm.PackageManager;",
      "import android.media.AudioAttributes;",
      "import android.media.AudioDeviceCallback;",
      "import android.media.AudioDeviceInfo;",
      "import android.media.AudioFocusRequest;",
      "import android.media.AudioManager;",
      "import android.media.MediaScannerConnection;",
      "import android.net.Uri;",
      "import android.os.Build;",
      "import android.os.Bundle;",
      "import android.os.Environment;",
      "import android.os.Handler;",
      "import android.os.Looper;",
      "import android.os.PowerManager;",
      "import android.provider.MediaStore;",
      "import android.provider.Settings;",
      "import android.util.Base64;",
      "import android.webkit.JavascriptInterface;",
      "import androidx.core.app.ActivityCompat;",
      "import androidx.core.content.ContextCompat;",
      "import androidx.core.content.FileProvider;",
      "import androidx.core.graphics.Insets;",
      "import androidx.core.view.ViewCompat;",
      "import androidx.core.view.WindowInsetsCompat;",
      "import com.getcapacitor.BridgeActivity;",
      "import com.google.firebase.messaging.FirebaseMessaging;",
      "import org.json.JSONObject;",
      "import java.io.ByteArrayOutputStream;",
      "import java.io.File;",
      "import java.io.FileOutputStream;",
      "import java.io.InputStream;",
      "import java.io.OutputStream;",
      "import java.net.HttpURLConnection;",
      "import java.net.URL;",
      "import java.util.concurrent.ConcurrentHashMap;",
      "import java.util.Map;",
      "",
      "public class MainActivity extends BridgeActivity {",
      "    private boolean kcOriBridgeAdded = false;",
      "    private boolean kcLivePathApplied = false;",
      "    private volatile String kcPendingNativeActionJson = \"\";",
      "    private final Object kcActionLock = new Object();",
      "    private static final int KC_WARM_BG = 0xFF2B070D;",
      f"    private static final long KC_APK_BUILD_EPOCH = {_dyn_apk_epoch}L;",
      f"    private static final int KC_NATIVE_REV = {_dyn_native_rev};",
      "    private volatile boolean kcApkDownloading = false;",
      "    private volatile boolean kcOtaDownloading = false;",
      "    private File kcPendingInstallApkFile = null;",
      "    private final Map<String, OutputStream> kcVidStreams = new ConcurrentHashMap<>();",
      "    private final Map<String, Uri> kcVidUris = new ConcurrentHashMap<>();",
      "    private final Map<String, File> kcVidFiles = new ConcurrentHashMap<>();",
      "    private final Map<String, String> kcVidMimes = new ConcurrentHashMap<>();",
      "    private AudioFocusRequest kcCallAudioFocusReq = null;",
      "    private AudioFocusRequest kcListenerAudioFocusReq = null;",
      "    private volatile boolean kcGsmCallInterrupted = false;",
      "    private boolean kcInCallAudioMode = false;",
      "    private final AudioManager.OnAudioFocusChangeListener kcAudioFocusListener = new AudioManager.OnAudioFocusChangeListener() {",
      "        @Override",
      "        public void onAudioFocusChange(int focusChange) {",
      "            if (!kcInCallAudioMode && !kcOngoingCallActive) return;",
      "            if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT || focusChange == AudioManager.AUDIOFOCUS_LOSS) {",
      "                boolean isRealCellularCall = false;",
      "                try { AudioManager amChk = (AudioManager) getSystemService(AUDIO_SERVICE); int mNow = (amChk != null) ? amChk.getMode() : AudioManager.MODE_NORMAL; isRealCellularCall = (mNow == AudioManager.MODE_IN_CALL || mNow == AudioManager.MODE_RINGTONE); } catch (Throwable ignoredChk) {}",
      "                if (isRealCellularCall && !kcGsmCallInterrupted) { kcGsmCallInterrupted = true; kcNotifyWebGsmCallState(true); }",
      "                else if (!isRealCellularCall && !kcGsmCallInterrupted) { new Handler(Looper.getMainLooper()).postDelayed(() -> { if ((!kcInCallAudioMode && !kcOngoingCallActive) || kcGsmCallInterrupted) return; try { AudioManager am2 = (AudioManager) getSystemService(AUDIO_SERVICE); int m2 = (am2 != null) ? am2.getMode() : AudioManager.MODE_NORMAL; if (m2 == AudioManager.MODE_IN_CALL || m2 == AudioManager.MODE_RINGTONE) { kcGsmCallInterrupted = true; kcNotifyWebGsmCallState(true); } } catch (Throwable ignoredChk2) {} }, 250L); }",
      "            } else if (focusChange == AudioManager.AUDIOFOCUS_GAIN) {",
      "                if (kcGsmCallInterrupted) {",
      "                    kcGsmCallInterrupted = false;",
      "                    try { if (kcInCallAudioMode) kcApplyCallAudioRouting(kcLastWantSpeaker); else if (kcOngoingCallActive) kcRequestListenerMediaFocus(); } catch (Throwable ignoredR) {}",
      "                    kcNotifyWebGsmCallState(false);",
      "                    new Handler(Looper.getMainLooper()).postDelayed(() -> { try { if (kcInCallAudioMode && !kcGsmCallInterrupted) kcApplyCallAudioRouting(kcLastWantSpeaker); } catch (Throwable ignoredR2) {} }, 450L);",
      "                }",
      "            }",
      "        }",
      "    };",
      "    private void kcNotifyWebGsmCallState(final boolean onPhoneCall) {",
      "        try {",
      "            if (getBridge() == null || getBridge().getWebView() == null) return;",
      "            final String js = \"if(window.kcOnNativePhoneCallState){window.kcOnNativePhoneCallState(\" + (onPhoneCall ? \"true\" : \"false\") + \");}\";",
      "            runOnUiThread(() -> { try { getBridge().getWebView().onResume(); getBridge().getWebView().resumeTimers(); getBridge().getWebView().evaluateJavascript(js, null); } catch (Throwable ignored) {} });",
      "        } catch (Throwable ignored) {}",
      "    }",
      "    private int kcSavedCallVol = -1;",
      "    private int kcBareLoudspeakerGuardLvl = 0;",
      "    private boolean kcLastHeadsetState = false;",
      "    private boolean kcLastWantSpeaker = true;",
      "    private final Object kcAudioLock = new Object();",
      "    private AudioDeviceCallback kcAudioDevCb = null;",
      "    private volatile boolean kcOngoingCallActive = false;",
      "    private volatile boolean kcOngoingCallIsVideo = false;",
      "    private volatile String kcOngoingCallPeer = \"\";",
      "",
      "    private boolean kcHasExternalHeadset(AudioManager am) {",
      "        if (am == null) return false;",
      "        try {",
      "            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {",
      "                AudioDeviceInfo[] outs = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);",
      "                for (AudioDeviceInfo d : outs) {",
      "                    int t = d.getType();",
      "                    if (t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES ||",
      "                        t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP ||",
      "                        t == AudioDeviceInfo.TYPE_USB_HEADSET || t == AudioDeviceInfo.TYPE_HEARING_AID || t == 26) {",
      "                        return true;",
      "                    }",
      "                }",
      "            } else {",
      "                return am.isWiredHeadsetOn() || am.isBluetoothScoOn() || am.isBluetoothA2dpOn();",
      "            }",
      "        } catch (Throwable ignored) {}",
      "        return false;",
      "    }",
      "",
      "    private void kcRequestListenerMediaFocus() {",
      "        synchronized (kcAudioLock) {",
      "            if (kcInCallAudioMode) return;",
      "            try {",
      "                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);",
      "                if (am == null) return;",
      "                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {",
      "                    if (kcListenerAudioFocusReq == null) {",
      "                        AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();",
      "                        kcListenerAudioFocusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(aa).setOnAudioFocusChangeListener(kcAudioFocusListener).setAcceptsDelayedFocusGain(true).build();",
      "                    }",
      "                    am.requestAudioFocus(kcListenerAudioFocusReq);",
      "                } else { am.requestAudioFocus(kcAudioFocusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN); }",
      "            } catch (Throwable ignored) {}",
      "        }",
      "    }",
      "    private void kcAbandonListenerMediaFocus() {",
      "        synchronized (kcAudioLock) {",
      "            try {",
      "                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);",
      "                if (am != null) {",
      "                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && kcListenerAudioFocusReq != null) { am.abandonAudioFocusRequest(kcListenerAudioFocusReq); kcListenerAudioFocusReq = null; }",
      "                    else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O && !kcInCallAudioMode) { am.abandonAudioFocus(kcAudioFocusListener); }",
      "                }",
      "            } catch (Throwable ignored) {}",
      "        }",
      "    }",
      "    private String kcApplyCallAudioRouting(boolean wantSpeaker) {",
      "        synchronized (kcAudioLock) {",
      "        kcAbandonListenerMediaFocus();",
      "        try {",
      "            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);",
      "            if (am == null) return \"unknown\";",
      "            if (!kcInCallAudioMode) {",
      "                kcInCallAudioMode = true;",
      "                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {",
      "                    AudioAttributes aa = new AudioAttributes.Builder()",
      "                        .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)",
      "                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)",
      "                        .build();",
      "                    kcCallAudioFocusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)",
      "                        .setAudioAttributes(aa)",
      "                        .setOnAudioFocusChangeListener(kcAudioFocusListener)",
      "                        .setAcceptsDelayedFocusGain(true)",
      "                        .build();",
      "                    am.requestAudioFocus(kcCallAudioFocusReq);",
      "                } else {",
      "                    am.requestAudioFocus(kcAudioFocusListener, AudioManager.STREAM_VOICE_CALL, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);",
      "                }",
      "            }",
      "            am.setMode(AudioManager.MODE_IN_COMMUNICATION);",
      "            runOnUiThread(() -> { try { setVolumeControlStream(AudioManager.STREAM_VOICE_CALL); } catch (Throwable ignored) {} });",
      "            kcLastWantSpeaker = wantSpeaker;",
      "            boolean hasHeadset = kcHasExternalHeadset(am);",
      "            kcLastHeadsetState = hasHeadset;",
      "            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && kcAudioDevCb == null) {",
      "                try {",
      "                    kcAudioDevCb = new AudioDeviceCallback() {",
      "                        @Override",
      "                        public void onAudioDevicesAdded(AudioDeviceInfo[] addedDevices) {",
      "                            if (!kcInCallAudioMode) return;",
      "                            try { AudioManager amCb = (AudioManager) getSystemService(AUDIO_SERVICE); if (amCb == null) return; boolean curHsCb = kcHasExternalHeadset(amCb); if (curHsCb != kcLastHeadsetState) { kcApplyCallAudioRouting(kcLastWantSpeaker); if (curHsCb) kcApplyBareLoudspeakerGuard(0); } } catch (Throwable ignored) {}",
      "                        }",
      "                        @Override",
      "                        public void onAudioDevicesRemoved(AudioDeviceInfo[] removedDevices) {",
      "                            if (!kcInCallAudioMode) return;",
      "                            try { AudioManager amCb = (AudioManager) getSystemService(AUDIO_SERVICE); if (amCb == null) return; boolean curHsCb = kcHasExternalHeadset(amCb); if (curHsCb != kcLastHeadsetState) { kcApplyCallAudioRouting(kcLastWantSpeaker); } } catch (Throwable ignored) {}",
      "                        }",
      "                    };",
      "                    am.registerAudioDeviceCallback(kcAudioDevCb, new Handler(Looper.getMainLooper()));",
      "                } catch (Throwable ignored) {}",
      "            }",
      "            if (hasHeadset) {",
      "                am.setSpeakerphoneOn(false);",
      "                if (Build.VERSION.SDK_INT >= 31) {",
      "                    try {",
      "                        boolean hsRouted31 = false;",
      "                        for (AudioDeviceInfo d : am.getAvailableCommunicationDevices()) {",
      "                            int t = d.getType();",
      "                            if (t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || t == AudioDeviceInfo.TYPE_USB_HEADSET || t == 26) {",
      "                                hsRouted31 = am.setCommunicationDevice(d);",
      "                                break;",
      "                            }",
      "                        }",
      "                        if (!hsRouted31) am.clearCommunicationDevice();",
      "                    } catch (Throwable ignored) {}",
      "                }",
      "                return \"headset\";",
      "            }",
      "            boolean routedVia31 = false;",
      "            if (Build.VERSION.SDK_INT >= 31) {",
      "                try {",
      "                    int targetType = wantSpeaker ? AudioDeviceInfo.TYPE_BUILTIN_SPEAKER : AudioDeviceInfo.TYPE_BUILTIN_EARPIECE;",
      "                    for (AudioDeviceInfo d : am.getAvailableCommunicationDevices()) {",
      "                        if (d.getType() == targetType) {",
      "                            routedVia31 = am.setCommunicationDevice(d);",
      "                            break;",
      "                        }",
      "                    }",
      "                } catch (Throwable ignored) {}",
      "            }",
      "            if (!routedVia31) am.setSpeakerphoneOn(wantSpeaker);",
      "            return wantSpeaker ? \"speaker\" : \"earpiece\";",
      "        } catch (Throwable ignored) {",
      "            return wantSpeaker ? \"speaker\" : \"earpiece\";",
      "        }",
      "        }",
      "    }",
      "",
      "    private void kcApplyBareLoudspeakerGuard(int level) {",
      "        synchronized (kcAudioLock) {",
      "        try {",
      "            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);",
      "            if (am == null) return;",
      "            // [v94] Respect user hardware volume buttons 100% — NEVER force STREAM_VOICE_CALL volume down!",
      "            boolean curHs = kcHasExternalHeadset(am);",
      "            if (kcInCallAudioMode && curHs != kcLastHeadsetState) { kcApplyCallAudioRouting(kcLastWantSpeaker); }",
      "            kcBareLoudspeakerGuardLvl = 0;",
      "            kcSavedCallVol = -1;",
      "        } catch (Throwable ignored) {}",
      "        }",
      "    }",
      "",
      "    private void kcReleaseCallAudioRouting() {",
      "        synchronized (kcAudioLock) {",
      "        kcApplyBareLoudspeakerGuard(0);",
      "        try {",
      "            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);",
      "            if (am != null) {",
      "                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && kcAudioDevCb != null) {",
      "                    try { am.unregisterAudioDeviceCallback(kcAudioDevCb); } catch (Throwable ignored) {}",
      "                    kcAudioDevCb = null;",
      "                }",
      "                if (Build.VERSION.SDK_INT >= 31) {",
      "                    try { am.clearCommunicationDevice(); } catch (Throwable ignored) {}",
      "                }",
      "                am.setSpeakerphoneOn(false);",
      "                am.setMode(AudioManager.MODE_NORMAL);",
      "                runOnUiThread(() -> { try { setVolumeControlStream(AudioManager.USE_DEFAULT_STREAM_TYPE); } catch (Throwable ignored) {} });",
      "                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && kcCallAudioFocusReq != null) {",
      "                    am.abandonAudioFocusRequest(kcCallAudioFocusReq);",
      "                    kcCallAudioFocusReq = null;",
      "                } else {",
      "                    am.abandonAudioFocus(kcAudioFocusListener);",
      "                }",
      "            }",
      "            kcGsmCallInterrupted = false;",
      "            kcInCallAudioMode = false;",
      "        } catch (Throwable ignored) {}",
      "        }",
      "        if (kcOngoingCallActive && !kcOngoingCallIsVideo) kcRequestListenerMediaFocus();",
      "    }",
      "",
      "    private void kcEmitApkProgress(final String status, final int pct, final String msg) {",
      "        try {",
      "            if (getBridge() == null || getBridge().getWebView() == null) return;",
      "            final String safeSt = (status != null ? status : \"\").replace(\"'\", \"\");",
      "            final String safeMsg = (msg != null ? msg : \"\").replace(\"\\\\\", \"\\\\\\\\\").replace(\"'\", \"\\\\'\").replace(\"\\r\", \" \").replace(\"\\n\", \" \");",
      "            final String js = \"if(window.__kcOnNativeApkProgress){window.__kcOnNativeApkProgress('\" + safeSt + \"',\" + pct + \",'\" + safeMsg + \"');}\";",
      "            runOnUiThread(() -> {",
      "                try { getBridge().getWebView().evaluateJavascript(js, null); } catch (Throwable ignored) {}",
      "            });",
      "        } catch (Throwable ignored) {}",
      "    }",
      "",
      "    private void kcLaunchApkInstaller(final File apkFile) {",
      "        if (apkFile == null || !apkFile.exists()) return;",
      "        runOnUiThread(() -> {",
      "            try {",
      "                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {",
      "                    kcPendingInstallApkFile = apkFile;",
      "                    kcEmitApkProgress(\"need_perm\", 100, \"एक बार 'Allow from this source' अनुमति चालू करें, वापस आते ही इंस्टॉल शुरू होगा।\");",
      "                    Intent permIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse(\"package:\" + getPackageName()));",
      "                    startActivity(permIntent);",
      "                    return;",
      "                }",
      "                kcPendingInstallApkFile = null;",
      "                kcEmitApkProgress(\"installing\", 100, \"अपडेट तैयार है — कृपया 'Update / इंस्टॉल करें' दबाएँ\");",
      "                Uri apkUri;",
      "                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {",
      "                    apkUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + \".fileprovider\", apkFile);",
      "                } else {",
      "                    apkUri = Uri.fromFile(apkFile);",
      "                }",
      "                Intent installIntent = new Intent(Intent.ACTION_VIEW);",
      "                installIntent.setDataAndType(apkUri, \"application/vnd.android.package-archive\");",
      "                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);",
      "                startActivity(installIntent);",
      "            } catch (Throwable ex) {",
      "                kcEmitApkProgress(\"error\", 0, \"इंस्टॉलर खोलने में त्रुटि: \" + ex.getMessage());",
      "            }",
      "        });",
      "    }",
      "",
      "    private void kcCaptureLaunchIntent(Intent intent, boolean dispatchNow) {",
      "        if (intent == null) return;",
      "        try {",
      "            String act = intent.getStringExtra(\"kc_action\");",
      "            if ((act == null || act.trim().length() == 0) && Intent.ACTION_VIEW.equals(intent.getAction()) && intent.getData() != null) {",
      "                Uri dlUri = intent.getData();",
      "                JSONObject dlObj = new JSONObject();",
      "                dlObj.put(\"action\", \"deep_link\");",
      "                dlObj.put(\"url\", dlUri.toString());",
      "                String dType = dlUri.getQueryParameter(\"type\");",
      "                String dId = dlUri.getQueryParameter(\"id\");",
      "                String dPath = dlUri.getPath() != null ? dlUri.getPath() : \"\";",
      "                if (dType == null || dType.length() == 0) {",
      "                    if (dPath.startsWith(\"/p/\")) { dType = \"poem\"; dId = Uri.decode(dPath.substring(3)); }",
      "                    else if (dPath.startsWith(\"/s/\")) { dType = \"swarsabha\"; dId = Uri.decode(dPath.substring(3)); }",
      "                    else if (dPath.startsWith(\"/poet/\")) { dType = \"poet\"; dId = Uri.decode(dPath.substring(6)); }",
      "                    else if (dPath.startsWith(\"/v/\")) { dType = \"video\"; dId = Uri.decode(dPath.substring(3)); }",
      "                    else if (dPath.startsWith(\"/b/\")) { dType = \"ebook\"; dId = Uri.decode(dPath.substring(3)); }",
      "                    else if (dPath.startsWith(\"/e/\")) { dType = \"event\"; dId = Uri.decode(dPath.substring(3)); }",
      "                }",
      "                String dMode = dlUri.getQueryParameter(\"m\");",
      "                String dTitle = dlUri.getQueryParameter(\"t\");",
      "                dlObj.put(\"dlType\", dType != null ? dType : \"\");",
      "                dlObj.put(\"dlId\", dId != null ? dId : \"\");",
      "                dlObj.put(\"dlMode\", dMode != null ? dMode : \"\");",
      "                dlObj.put(\"dlTitle\", dTitle != null ? dTitle : \"\");",
      "                dlObj.put(\"ts\", System.currentTimeMillis());",
      "                final String dlJson = dlObj.toString();",
      "                intent.setData(null);",
      "                if (dispatchNow && getBridge() != null && getBridge().getWebView() != null) {",
      "                    synchronized (kcActionLock) { kcPendingNativeActionJson = \"\"; }",
      "                    final String dlJs = dlJson.replace(\"\\\\\", \"\\\\\\\\\").replace(\"'\", \"\\\\'\").replace(\"\\r\", \" \").replace(\"\\n\", \" \");",
      "                    runOnUiThread(() -> {",
      "                        try {",
      "                            getBridge().getWebView().evaluateJavascript(\"if(window.kcHandleNativeAction){window.kcHandleNativeAction('\" + dlJs + \"');}\", null);",
      "                        } catch (Throwable exDl) {",
      "                            synchronized (kcActionLock) { kcPendingNativeActionJson = dlJson; }",
      "                        }",
      "                    });",
      "                } else {",
      "                    synchronized (kcActionLock) { kcPendingNativeActionJson = dlJson; }",
      "                }",
      "                return;",
      "            }",
      "            if (act == null || act.trim().length() == 0) return;",
      "            if (\"answer_call\".equals(act) || \"decline_call\".equals(act)) {",
      "                KavyaIncomingCallService.stopRinging(this);",
      "            }",
      "            JSONObject obj = new JSONObject();",
      "            obj.put(\"action\", act);",
      "            obj.put(\"roomId\", intent.getStringExtra(\"kc_room_id\") != null ? intent.getStringExtra(\"kc_room_id\") : \"\");",
      "            obj.put(\"callType\", intent.getStringExtra(\"kc_call_type\") != null ? intent.getStringExtra(\"kc_call_type\") : \"audio\");",
      "            obj.put(\"callerName\", intent.getStringExtra(\"kc_caller_name\") != null ? intent.getStringExtra(\"kc_caller_name\") : \"\");",
      "            obj.put(\"notifType\", intent.getStringExtra(\"kc_notif_type\") != null ? intent.getStringExtra(\"kc_notif_type\") : \"\");",
      "            obj.put(\"targetId\", intent.getStringExtra(\"kc_target_id\") != null ? intent.getStringExtra(\"kc_target_id\") : \"\");",
      "            obj.put(\"ts\", System.currentTimeMillis());",
      "            final String capturedJson = obj.toString();",
      "            intent.removeExtra(\"kc_action\");",
      "            if (dispatchNow && getBridge() != null && getBridge().getWebView() != null) {",
      "                synchronized (kcActionLock) { kcPendingNativeActionJson = \"\"; }",
      "                final String payloadJs = capturedJson.replace(\"\\\\\", \"\\\\\\\\\").replace(\"'\", \"\\\\'\").replace(\"\\r\", \" \").replace(\"\\n\", \" \");",
      "                runOnUiThread(new Runnable() {",
      "                    @Override",
      "                    public void run() {",
      "                        try {",
      "                            getBridge().getWebView().evaluateJavascript(\"if(window.kcHandleNativeAction){window.kcHandleNativeAction('\" + payloadJs + \"');}\", null);",
      "                        } catch (Throwable exDisp) {",
      "                            synchronized (kcActionLock) { kcPendingNativeActionJson = capturedJson; }",
      "                        }",
      "                    }",
      "                });",
      "            } else {",
      "                synchronized (kcActionLock) { kcPendingNativeActionJson = capturedJson; }",
      "            }",
      "        } catch (Throwable ignored) {}",
      "    }",
      "",
      "    private void kcFetchNativeFcmTokenAsync() {",
      "        try {",
      "            try { FirebaseMessaging.getInstance().subscribeToTopic(\"kc_all_users\"); } catch (Throwable ignored) {}",
      "            FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {",
      "                try {",
      "                    if (task.isSuccessful() && task.getResult() != null && task.getResult().length() > 10) {",
      "                        String tk = task.getResult();",
      "                        getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE).edit().putString(\"fcm_token\", tk).apply();",
      "                        if (getBridge() != null && getBridge().getWebView() != null) {",
      "                            final String safeTk = tk.replace(\"'\", \"\");",
      "                            runOnUiThread(() -> {",
      "                                try {",
      "                                    getBridge().getWebView().evaluateJavascript(\"if(window.kcOnNativeFcmToken){window.kcOnNativeFcmToken('\" + safeTk + \"');}\", null);",
      "                                } catch (Throwable ignored) {}",
      "                            });",
      "                        }",
      "                    }",
      "                } catch (Throwable ignored) {}",
      "            });",
      "        } catch (Throwable ignored) {}",
      "    }",
      "",
      "    private boolean kcAskedNotifPerm = false;",
      "",
      "    private void kcAutoRequestNotifPermissionIfNeeded() {",
      "        try {",
      "            if (kcAskedNotifPerm) return;",
      "            kcAskedNotifPerm = true;",
      "            if (Build.VERSION.SDK_INT >= 33) {",
      "                if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {",
      "                    ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9041);",
      "                }",
      "            }",
      "        } catch (Throwable ignored) {}",
      "    }",
      "",
      "    @Override",
      "    public void onCreate(Bundle savedInstanceState) {",
      "        super.onCreate(savedInstanceState);",
      "        KavyaNotificationHelper.ensureChannels(this);",
      "        kcAutoRequestNotifPermissionIfNeeded();",
      "        kcCaptureLaunchIntent(getIntent(), false);",
      "        kcFetchNativeFcmTokenAsync();",
      "        try {",
      "            if (getWindow() != null && getWindow().getDecorView() != null) {",
      "                getWindow().getDecorView().setBackgroundColor(KC_WARM_BG);",
      "                android.view.View contentRoot = findViewById(android.R.id.content);",
      "                if (contentRoot != null) {",
      "                    ViewCompat.setOnApplyWindowInsetsListener(contentRoot, (v, insets) -> {",
      "                        Insets sb = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());",
      "                        Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());",
      "                        v.setPadding(sb.left, sb.top, sb.right, Math.max(sb.bottom, ime.bottom));",
      "                        return WindowInsetsCompat.CONSUMED;",
      "                    });",
      "                }",
      "            }",
      "        } catch (Throwable ignored) {}",
      "        kcEnsureNativeBridges();",
      "    }",
      "",
      "    private long kcLastTokenFetchMs = 0L;",
      "",
      "    @Override",
      "    public void onResume() {",
      "        super.onResume();",
      "        if (kcGsmCallInterrupted && (kcInCallAudioMode || kcOngoingCallActive)) {",
      "            final Runnable checkResumeGsmEnd = () -> { if (!kcGsmCallInterrupted) return; try { AudioManager amRes = (AudioManager) getSystemService(AUDIO_SERVICE); int mRes = (amRes != null) ? amRes.getMode() : AudioManager.MODE_NORMAL; if (mRes != AudioManager.MODE_IN_CALL && mRes != AudioManager.MODE_RINGTONE) { kcGsmCallInterrupted = false; if (kcInCallAudioMode) kcApplyCallAudioRouting(kcLastWantSpeaker); else if (kcOngoingCallActive) kcRequestListenerMediaFocus(); kcNotifyWebGsmCallState(false); new Handler(Looper.getMainLooper()).postDelayed(() -> { try { if (kcInCallAudioMode && !kcGsmCallInterrupted) kcApplyCallAudioRouting(kcLastWantSpeaker); } catch (Throwable ignoredR3) {} }, 450L); } } catch (Throwable ignoredRes) {} };",
      "            checkResumeGsmEnd.run();",
      "            if (kcGsmCallInterrupted) { new Handler(Looper.getMainLooper()).postDelayed(checkResumeGsmEnd, 650L); new Handler(Looper.getMainLooper()).postDelayed(checkResumeGsmEnd, 1500L); new Handler(Looper.getMainLooper()).postDelayed(checkResumeGsmEnd, 2800L); }",
      "        } else if (kcOngoingCallActive && !kcInCallAudioMode && !kcOngoingCallIsVideo) {",
      "            kcRequestListenerMediaFocus();",
      "        }",
      "        try {",
      "            if (kcPendingInstallApkFile != null && kcPendingInstallApkFile.exists()) {",
      "                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getPackageManager().canRequestPackageInstalls()) {",
      "                    File readyApk = kcPendingInstallApkFile;",
      "                    kcPendingInstallApkFile = null;",
      "                    kcLaunchApkInstaller(readyApk);",
      "                }",
      "            }",
      "        } catch (Throwable ignored) {}",
      "        if (KavyaRtmpLiveActivity.pendingResultReady) {",
      "            KavyaRtmpLiveActivity.pendingResultReady = false;",
      "            final String rJson = KavyaRtmpLiveActivity.lastResultJson;",
      "            if (rJson != null && rJson.length() > 0 && getBridge() != null && getBridge().getWebView() != null) {",
      "                getBridge().getWebView().postDelayed(() -> { try { getBridge().getWebView().evaluateJavascript(\"if(window.kcOnNativeRtmpEvent)window.kcOnNativeRtmpEvent(\" + JSONObject.quote(rJson) + \");\", null); } catch (Throwable ignored) {} }, 250L);",
      "            }",
      "        }",
      "        long now = System.currentTimeMillis();",
      "        if ((now - kcLastTokenFetchMs) > 60000L) {",
      "            kcLastTokenFetchMs = now;",
      "            kcFetchNativeFcmTokenAsync();",
      "        }",
      "    }",
      "",
      "    @Override",
      "    protected void onNewIntent(Intent intent) {",
      "        super.onNewIntent(intent);",
      "        setIntent(intent);",
      "        kcCaptureLaunchIntent(intent, true);",
      "    }",
      "",
      "    private PictureInPictureParams kcBuildCallPipParams(boolean autoEnter) {",
      "        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return null;",
      "        PictureInPictureParams.Builder b = new PictureInPictureParams.Builder()",
      "            .setAspectRatio(new Rational(3, 4));",
      "        if (Build.VERSION.SDK_INT >= 31) {",
      "            b.setAutoEnterEnabled(autoEnter);",
      "            b.setSeamlessResizeEnabled(true);",
      "        }",
      "        return b.build();",
      "    }",
      "",
      "    private void kcApplyAutoPipFlag(final boolean active) {",
      "        if (Build.VERSION.SDK_INT < 31) return;",
      "        runOnUiThread(() -> {",
      "            try {",
      "                PictureInPictureParams p = kcBuildCallPipParams(active);",
      "                if (p != null) setPictureInPictureParams(p);",
      "            } catch (Throwable ignored) {}",
      "        });",
      "    }",
      "",
      "    private void kcTryEnterCallPipNow() {",
      "        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;",
      "        runOnUiThread(() -> {",
      "            try {",
      "                if (!kcOngoingCallActive || !kcOngoingCallIsVideo || isFinishing() || isDestroyed()) return;",
      "                if (!getPackageManager().hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE)) return;",
      "                if (isInPictureInPictureMode()) return;",
      "                PictureInPictureParams p = kcBuildCallPipParams(true);",
      "                if (p != null) enterPictureInPictureMode(p);",
      "            } catch (Throwable ignored) {}",
      "        });",
      "    }",
      "",
      "    @Override",
      "    public void onUserLeaveHint() {",
      "        super.onUserLeaveHint();",
      "        if (kcOngoingCallActive && kcOngoingCallIsVideo && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && Build.VERSION.SDK_INT < 31) {",
      "            kcTryEnterCallPipNow();",
      "        }",
      "    }",
      "",
      "    @Override",
      "    public void onPictureInPictureModeChanged(boolean isInPip, Configuration newConfig) {",
      "        super.onPictureInPictureModeChanged(isInPip, newConfig);",
      "        try {",
      "            if (getBridge() != null && getBridge().getWebView() != null) {",
      "                final String js = \"if(window.kcOnNativePipChanged){window.kcOnNativePipChanged(\" + (isInPip ? \"true\" : \"false\") + \");}\";",
      "                runOnUiThread(() -> {",
      "                    try {",
      "                        getBridge().getWebView().onResume();",
      "                        getBridge().getWebView().resumeTimers();",
      "                        getBridge().getWebView().evaluateJavascript(js, null);",
      "                    } catch (Throwable ignored) {}",
      "                });",
      "            }",
      "        } catch (Throwable ignored) {}",
      "    }",
      "",
      "    @Override",
      "    public void onPause() {",
      "        super.onPause();",
      "        if (kcOngoingCallActive || kcInCallAudioMode) {",
      "            try {",
      "                if (getBridge() != null && getBridge().getWebView() != null) {",
      "                    getBridge().getWebView().onResume();",
      "                    getBridge().getWebView().resumeTimers();",
      "                }",
      "            } catch (Throwable ignored) {}",
      "        }",
      "    }",
      "",
      "    @Override",
      "    public void onStop() {",
      "        super.onStop();",
      "        if (kcOngoingCallActive || kcInCallAudioMode) {",
      "            try {",
      "                if (getBridge() != null && getBridge().getWebView() != null) {",
      "                    getBridge().getWebView().onResume();",
      "                    getBridge().getWebView().resumeTimers();",
      "                }",
      "            } catch (Throwable ignored) {}",
      "        }",
      "    }",
      "",
      "    @Override",
      "    public void onDestroy() {",
      "        if (isFinishing()) { try { KavyaOngoingCallService.dispatchSwarSabhaLeaveAsync(); } catch (Throwable ignored) {} }",
      "        try { KavyaOngoingCallService.stopOngoing(this); } catch (Throwable ignored) {}",
      "        kcAbandonListenerMediaFocus();",
      "        try {",
      "            for (OutputStream os : kcVidStreams.values()) { if (os != null) { try { os.close(); } catch (Throwable ignored) {} } }",
      "            for (Uri u : kcVidUris.values()) { if (u != null) { try { getContentResolver().delete(u, null, null); } catch (Throwable ignored) {} } }",
      "            for (File f : kcVidFiles.values()) { if (f != null && f.exists()) { try { f.delete(); } catch (Throwable ignored) {} } }",
      "            kcVidStreams.clear(); kcVidUris.clear(); kcVidFiles.clear(); kcVidMimes.clear();",
      "        } catch (Throwable ignored) {}",
      "        kcReleaseCallAudioRouting();",
      "        super.onDestroy();",
      "    }",
      "",
      "    private void kcEnsureNativeBridges() {",
      "        if (getBridge() == null || getBridge().getWebView() == null) return;",
      "        try { getBridge().getWebView().setBackgroundColor(KC_WARM_BG); } catch (Throwable ignored) {}",
      "        try { getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false); } catch (Throwable ignored) {}",
      "            if (!kcOriBridgeAdded) {",
      "                kcOriBridgeAdded = true;",
      "                getBridge().getWebView().addJavascriptInterface(new Object() {",
      "                    @JavascriptInterface",
      "                    public void setMode(final String mode) {",
      "                        runOnUiThread(new Runnable() {",
      "                            @Override",
      "                            public void run() {",
      "                                if (\"landscape\".equals(mode)) {",
      "                                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);",
      "                                } else {",
      "                                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);",
      "                                }",
      "                            }",
      "                        });",
      "                    }",
      "                }, \"KCAndroidOrientation\");",
      "                getBridge().getWebView().addJavascriptInterface(new Object() {",
      "                    @JavascriptInterface",
      "                    public String enterCallAudioMode(final boolean wantSpeaker) {",
      "                        return kcApplyCallAudioRouting(wantSpeaker);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String setSpeakerphone(final boolean on) {",
      "                        return kcApplyCallAudioRouting(on);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void exitCallAudioMode() {",
      "                        kcReleaseCallAudioRouting();",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public boolean isHeadsetConnected() {",
      "                        try { AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE); return am != null && kcHasExternalHeadset(am); } catch (Throwable ignored) { return false; }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void setBareLoudspeakerGuard(final int level) {",
      "                        kcApplyBareLoudspeakerGuard(level);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void startOngoingCall(final String peerName, final boolean isVideo) {",
      "                        boolean wasActive = kcOngoingCallActive;",
      "                        kcOngoingCallActive = true;",
      "                        kcOngoingCallIsVideo = isVideo;",
      "                        kcOngoingCallPeer = (peerName != null && peerName.trim().length() > 0) ? peerName.trim() : \"काव्य चौपाल कॉल\";",
      "                        try { KavyaOngoingCallService.startOngoing(MainActivity.this, kcOngoingCallPeer, isVideo); } catch (Throwable ignored) {}",
      "                        if (!kcInCallAudioMode && !isVideo) kcRequestListenerMediaFocus();",
      "                        kcApplyAutoPipFlag(isVideo);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void stopOngoingCall() {",
      "                        kcOngoingCallActive = false;",
      "                        kcOngoingCallIsVideo = false;",
      "                        kcAbandonListenerMediaFocus();",
      "                        try { KavyaOngoingCallService.stopOngoing(MainActivity.this); } catch (Throwable ignored) {}",
      "                        kcApplyAutoPipFlag(false);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void enterCallPipNow() {",
      "                        kcTryEnterCallPipNow();",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void setSwarSabhaSession(final String roomId, final String peerId, final String workerUrl, final boolean listenerOnly) {",
      "                        try { KavyaOngoingCallService.setSwarSabhaSession(roomId, peerId, workerUrl, listenerOnly); } catch (Throwable ignored) {}",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void clearSwarSabhaSession() {",
      "                        try { KavyaOngoingCallService.clearSwarSabhaSession(); } catch (Throwable ignored) {}",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void moveAppToBackground() {",
      "                        runOnUiThread(() -> { try { moveTaskToBack(true); } catch (Throwable ignored) {} });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public boolean isCellularCallActiveNow() {",
      "                        try { AudioManager amC = (AudioManager) getSystemService(AUDIO_SERVICE); int mC = (amC != null) ? amC.getMode() : AudioManager.MODE_NORMAL; return (mC == AudioManager.MODE_IN_CALL || mC == AudioManager.MODE_RINGTONE); } catch (Throwable ignored) { return false; }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public boolean isInPipMode() {",
      "                        try { return Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && isInPictureInPictureMode(); } catch (Throwable ignored) { return false; }",
      "                    }",
      "                }, \"KCAndroidAudio\");",
      "                getBridge().getWebView().addJavascriptInterface(new Object() {",
      "                    @JavascriptInterface",
      "                    public boolean isAvailable() { return true; }",
      "                    @JavascriptInterface",
      "                    public String getVideoCapabilities() { return KavyaRtmpLiveActivity.probeDeviceVideoCapabilities(MainActivity.this); }",
      "                    @JavascriptInterface",
      "                    public boolean isBroadcasting() { return KavyaRtmpLiveActivity.isBroadcastingNow; }",
      "                    @JavascriptInterface",
      "                    public String getLastResultJson() { return KavyaRtmpLiveActivity.lastResultJson != null ? KavyaRtmpLiveActivity.lastResultJson : \"\"; }",
      "                    @JavascriptInterface",
      "                    public void stopBroadcast() {",
      "                        try { Intent i = new Intent(KavyaRtmpLiveActivity.ACTION_FORCE_STOP); i.setPackage(getPackageName()); sendBroadcast(i); } catch (Throwable ignored) {}",
      "                    }",
      "                    @JavascriptInterface",
      "                    public void startBroadcast(final String configJson) {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                KavyaRtmpLiveActivity.pendingConfigJson = (configJson != null) ? configJson : \"\";",
      "                                KavyaRtmpLiveActivity.pendingResultReady = false;",
      "                                Intent it = new Intent(MainActivity.this, KavyaRtmpLiveActivity.class);",
      "                                it.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);",
      "                                if (KavyaRtmpLiveActivity.pendingConfigJson.length() < 120000) it.putExtra(\"configJson\", KavyaRtmpLiveActivity.pendingConfigJson);",
      "                                startActivity(it);",
      "                            } catch (Throwable ex) {",
      "                                android.widget.Toast.makeText(MainActivity.this, \"लाइव शुरू करने में त्रुटि\", android.widget.Toast.LENGTH_LONG).show();",
      "                            }",
      "                        });",
      "                    }",
      "                }, \"KCAndroidRtmpLive\");",
      "                getBridge().getWebView().addJavascriptInterface(new Object() {",
      "                    // Uses Activity-scoped kcVidStreams/Uris/Files for guaranteed onDestroy cleanup",
      "",
      "                    private String kcCleanBareMime(String m, String fallback) {",
      "                        if (m == null || m.trim().length() == 0) return fallback;",
      "                        String s = m.trim().toLowerCase();",
      "                        int semi = s.indexOf(\";\");",
      "                        if (semi != -1) s = s.substring(0, semi).trim();",
      "                        return s.length() > 0 ? s : fallback;",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String beginVideoSave(final String fileName, final String mimeType) {",
      "                        try {",
      "                            String safeMime = kcCleanBareMime(mimeType, \"video/mp4\");",
      "                            String defExt = safeMime.contains(\"mp4\") ? \".mp4\" : \".webm\";",
      "                            String safeName = (fileName != null && fileName.length() > 0) ? fileName : (\"kavya_chaupal_\" + System.currentTimeMillis() + defExt);",
      "                            if (safeMime.contains(\"mp4\") && !safeName.toLowerCase().endsWith(\".mp4\")) {",
      "                                int dotIdx = safeName.lastIndexOf(\".\");",
      "                                safeName = (dotIdx > 0 ? safeName.substring(0, dotIdx) : safeName) + \".mp4\";",
      "                            }",
      "                            String handle = \"v_\" + System.currentTimeMillis() + \"_\" + (int)(Math.random() * 9000);",
      "                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {",
      "                                ContentValues cv = new ContentValues();",
      "                                cv.put(MediaStore.Video.Media.DISPLAY_NAME, safeName);",
      "                                cv.put(MediaStore.Video.Media.MIME_TYPE, safeMime);",
      "                                cv.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + \"/KavyaChaupal\");",
      "                                cv.put(MediaStore.Video.Media.IS_PENDING, 1);",
      "                                Uri uri = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cv);",
      "                                if (uri == null) return \"ERR:vid_insert_null\";",
      "                                OutputStream os = null;",
      "                                try { os = getContentResolver().openOutputStream(uri); } catch (Throwable openEx) {",
      "                                    try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {}",
      "                                    throw openEx;",
      "                                }",
      "                                if (os == null) {",
      "                                    try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {}",
      "                                    return \"ERR:vid_stream_null\";",
      "                                }",
      "                                kcVidStreams.put(handle, os);",
      "                                kcVidUris.put(handle, uri);",
      "                                kcVidMimes.put(handle, safeMime);",
      "                                return \"OK:\" + handle;",
      "                            } else {",
      "                                File dir = new File(getExternalFilesDir(Environment.DIRECTORY_MOVIES), \"KavyaChaupal\");",
      "                                if (!dir.exists()) dir.mkdirs();",
      "                                File outFile = new File(dir, safeName);",
      "                                FileOutputStream fos = new FileOutputStream(outFile);",
      "                                kcVidStreams.put(handle, fos);",
      "                                kcVidFiles.put(handle, outFile);",
      "                                kcVidMimes.put(handle, safeMime);",
      "                                return \"OK:\" + handle;",
      "                            }",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String appendVideoChunk(final String handle, final String base64Chunk) {",
      "                        try {",
      "                            OutputStream os = kcVidStreams.get(handle);",
      "                            if (os == null) return \"ERR:no_handle\";",
      "                            byte[] chunk = Base64.decode(base64Chunk, Base64.DEFAULT);",
      "                            os.write(chunk);",
      "                            return \"OK\";",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String finishVideoSave(final String handle) {",
      "                        OutputStream os = kcVidStreams.remove(handle);",
      "                        Uri uri = kcVidUris.remove(handle);",
      "                        File f = kcVidFiles.remove(handle);",
      "                        String mime = kcVidMimes.remove(handle);",
      "                        boolean finOk = false;",
      "                        try {",
      "                            if (os != null) { os.flush(); os.close(); os = null; }",
      "                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && uri != null) {",
      "                                ContentValues cv = new ContentValues();",
      "                                cv.put(MediaStore.Video.Media.IS_PENDING, 0);",
      "                                getContentResolver().update(uri, cv, null, null);",
      "                                try { getContentResolver().notifyChange(uri, null); } catch (Throwable ignored) {}",
      "                                finOk = true;",
      "                                return \"OK:\" + uri.toString();",
      "                            } else if (f != null) {",
      "                                MediaScannerConnection.scanFile(MainActivity.this, new String[]{ f.getAbsolutePath() }, new String[]{ mime != null ? mime : \"video/webm\" }, null);",
      "                                finOk = true;",
      "                                return \"OK:\" + f.getAbsolutePath();",
      "                            }",
      "                            return \"ERR:missing_target\";",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        } finally {",
      "                            if (os != null) { try { os.close(); } catch (Throwable ignored) {} }",
      "                            if (!finOk && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && uri != null) {",
      "                                try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {}",
      "                            } else if (!finOk && f != null && f.exists()) {",
      "                                try { f.delete(); } catch (Throwable ignored) {}",
      "                            }",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void cancelVideoSave(final String handle) {",
      "                        try {",
      "                            OutputStream os = kcVidStreams.remove(handle);",
      "                            Uri uri = kcVidUris.remove(handle);",
      "                            File f = kcVidFiles.remove(handle);",
      "                            kcVidMimes.remove(handle);",
      "                            if (os != null) { try { os.close(); } catch (Throwable ignored) {} }",
      "                            if (uri != null) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {} }",
      "                            if (f != null && f.exists()) { try { f.delete(); } catch (Throwable ignored) {} }",
      "                        } catch (Throwable ignored) {}",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String saveImageBase64(final String dataUrl, final String fileName, final String mimeType) {",
      "                        try {",
      "                            String raw = dataUrl;",
      "                            int b64Idx = raw.indexOf(\";base64,\");",
      "                            if (b64Idx != -1) raw = raw.substring(b64Idx + 8);",
      "                            else { int commaIdx = raw.lastIndexOf(\",\"); if (commaIdx != -1) raw = raw.substring(commaIdx + 1); }",
      "                            byte[] bytes = Base64.decode(raw, Base64.DEFAULT);",
      "                            String safeMime = kcCleanBareMime(mimeType, \"image/jpeg\");",
      "                            String safeName = (fileName != null && fileName.length() > 0) ? fileName : (\"kavya_chaupal_\" + System.currentTimeMillis() + \".jpg\");",
      "                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {",
      "                                ContentValues cv = new ContentValues();",
      "                                cv.put(MediaStore.Images.Media.DISPLAY_NAME, safeName);",
      "                                cv.put(MediaStore.Images.Media.MIME_TYPE, safeMime);",
      "                                cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + \"/KavyaChaupal\");",
      "                                cv.put(MediaStore.Images.Media.IS_PENDING, 1);",
      "                                Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);",
      "                                if (uri == null) return \"ERR:insert_null\";",
      "                                OutputStream os = null;",
      "                                boolean imgSavedOk = false;",
      "                                try {",
      "                                    os = getContentResolver().openOutputStream(uri);",
      "                                    if (os == null) return \"ERR:stream_null\";",
      "                                    os.write(bytes);",
      "                                    os.flush();",
      "                                    os.close(); os = null;",
      "                                    cv.clear();",
      "                                    cv.put(MediaStore.Images.Media.IS_PENDING, 0);",
      "                                    getContentResolver().update(uri, cv, null, null);",
      "                                    imgSavedOk = true;",
      "                                    return \"OK:\" + uri.toString();",
      "                                } finally {",
      "                                    if (os != null) { try { os.close(); } catch (Throwable ignored) {} }",
      "                                    if (!imgSavedOk) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {} }",
      "                                }",
      "                            } else {",
      "                                File dir = new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), \"KavyaChaupal\");",
      "                                if (!dir.exists()) dir.mkdirs();",
      "                                File outFile = new File(dir, safeName);",
      "                                FileOutputStream fos = null;",
      "                                try {",
      "                                    fos = new FileOutputStream(outFile);",
      "                                    fos.write(bytes);",
      "                                    fos.flush();",
      "                                } finally {",
      "                                    if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }",
      "                                }",
      "                                MediaScannerConnection.scanFile(MainActivity.this, new String[]{ outFile.getAbsolutePath() }, new String[]{ safeMime }, null);",
      "                                return \"OK:\" + outFile.getAbsolutePath();",
      "                            }",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String saveAudioBase64(final String dataUrl, final String fileName, final String mimeType) {",
      "                        try {",
      "                            String raw = dataUrl;",
      "                            int b64Idx = raw.indexOf(\";base64,\");",
      "                            if (b64Idx != -1) raw = raw.substring(b64Idx + 8);",
      "                            else { int commaIdx = raw.lastIndexOf(\",\"); if (commaIdx != -1) raw = raw.substring(commaIdx + 1); }",
      "                            byte[] bytes = Base64.decode(raw, Base64.DEFAULT);",
      "                            String safeMime = kcCleanBareMime(mimeType, \"audio/mp4\");",
      "                            String safeName = (fileName != null && fileName.length() > 0) ? fileName : (\"swarsabha_\" + System.currentTimeMillis() + \".webm\");",
      "                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {",
      "                                boolean useDownloads = safeMime.contains(\"webm\") || safeMime.contains(\"ogg\") || safeName.toLowerCase().endsWith(\".webm\");",
      "                                ContentValues cv = new ContentValues();",
      "                                cv.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);",
      "                                cv.put(MediaStore.MediaColumns.MIME_TYPE, useDownloads ? \"application/octet-stream\" : safeMime);",
      "                                cv.put(MediaStore.MediaColumns.RELATIVE_PATH, (useDownloads ? Environment.DIRECTORY_DOWNLOADS : Environment.DIRECTORY_MUSIC) + \"/KavyaChaupal\");",
      "                                cv.put(MediaStore.MediaColumns.IS_PENDING, 1);",
      "                                Uri uri = null;",
      "                                try { uri = getContentResolver().insert(useDownloads ? MediaStore.Downloads.EXTERNAL_CONTENT_URI : MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, cv); } catch (Throwable ignoredIns) { uri = null; }",
      "                                if (uri == null) {",
      "                                    cv.clear();",
      "                                    cv.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);",
      "                                    cv.put(MediaStore.MediaColumns.MIME_TYPE, \"application/octet-stream\");",
      "                                    cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + \"/KavyaChaupal\");",
      "                                    cv.put(MediaStore.MediaColumns.IS_PENDING, 1);",
      "                                    uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);",
      "                                }",
      "                                if (uri == null) return \"ERR:audio_insert_null\";",
      "                                OutputStream os = null;",
      "                                boolean audSavedOk = false;",
      "                                try {",
      "                                    os = getContentResolver().openOutputStream(uri);",
      "                                    if (os == null) return \"ERR:audio_stream_null\";",
      "                                    os.write(bytes);",
      "                                    os.flush();",
      "                                    os.close(); os = null;",
      "                                    cv.clear();",
      "                                    cv.put(MediaStore.Audio.Media.IS_PENDING, 0);",
      "                                    getContentResolver().update(uri, cv, null, null);",
      "                                    audSavedOk = true;",
      "                                    return \"OK:\" + uri.toString();",
      "                                } finally {",
      "                                    if (os != null) { try { os.close(); } catch (Throwable ignored) {} }",
      "                                    if (!audSavedOk) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {} }",
      "                                }",
      "                            } else {",
      "                                File dir = new File(getExternalFilesDir(Environment.DIRECTORY_MUSIC), \"KavyaChaupal\");",
      "                                if (!dir.exists()) dir.mkdirs();",
      "                                File outFile = new File(dir, safeName);",
      "                                FileOutputStream fos = null;",
      "                                try {",
      "                                    fos = new FileOutputStream(outFile);",
      "                                    fos.write(bytes);",
      "                                    fos.flush();",
      "                                } finally {",
      "                                    if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }",
      "                                }",
      "                                MediaScannerConnection.scanFile(MainActivity.this, new String[]{ outFile.getAbsolutePath() }, new String[]{ safeMime }, null);",
      "                                return \"OK:\" + outFile.getAbsolutePath();",
      "                            }",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String shareImageBase64(final String dataUrl, final String fileName, final String title, final String text) {",
      "                        try {",
      "                            String saved = saveImageBase64(dataUrl, fileName, \"image/jpeg\");",
      "                            if (saved == null || !saved.startsWith(\"OK:\")) return \"ERR:save_failed\";",
      "                            final String uriStr = saved.substring(3);",
      "                            if (!uriStr.startsWith(\"content://\")) return \"ERR:no_content_uri\";",
      "                            runOnUiThread(new Runnable() {",
      "                                @Override",
      "                                public void run() {",
      "                                    try {",
      "                                        Intent share = new Intent(Intent.ACTION_SEND);",
      "                                        share.setType(\"image/jpeg\");",
      "                                        share.putExtra(Intent.EXTRA_STREAM, Uri.parse(uriStr));",
      "                                        if (text != null && text.length() > 0) share.putExtra(Intent.EXTRA_TEXT, text);",
      "                                        if (title != null && title.length() > 0) share.putExtra(Intent.EXTRA_SUBJECT, title);",
      "                                        share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);",
      "                                        startActivity(Intent.createChooser(share, title != null ? title : \"काव्य चौपाल कार्ड साझा करें\"));",
      "                                    } catch (Throwable ignored) {}",
      "                                }",
      "                            });",
      "                            return \"OK:\" + uriStr;",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String shareMediaUri(final String uriStr, final String mimeType, final String title) {",
      "                        try {",
      "                            if (uriStr == null || !uriStr.startsWith(\"content://\")) return \"ERR:invalid_uri\";",
      "                            final String cleanMime = kcCleanBareMime(mimeType, \"video/mp4\");",
      "                            runOnUiThread(new Runnable() {",
      "                                @Override",
      "                                public void run() {",
      "                                    try {",
      "                                        Intent share = new Intent(Intent.ACTION_SEND);",
      "                                        share.setType(cleanMime);",
      "                                        share.putExtra(Intent.EXTRA_STREAM, Uri.parse(uriStr));",
      "                                        share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);",
      "                                        startActivity(Intent.createChooser(share, title != null ? title : \"काव्य चौपाल वीडियो साझा करें\"));",
      "                                    } catch (Throwable ignored) {}",
      "                                }",
      "                            });",
      "                            return \"OK\";",
      "                        } catch (Throwable ex) {",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "                }, \"KCAndroidMedia\");",
      "                getBridge().getWebView().addJavascriptInterface(new Object() {",
      "                    @JavascriptInterface",
      "                    public String getInstalledInfo() {",
      "                        try {",
      "                            SharedPreferences sp = getSharedPreferences(\"kc_live_updater\", MODE_PRIVATE);",
      "                            long liveEp = sp.getLong(\"live_epoch\", 0L);",
      "                            String liveVer = sp.getString(\"live_ver\", \"\");",
      "                            boolean canInst = (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) || getPackageManager().canRequestPackageInstalls();",
      "                            JSONObject j = new JSONObject();",
      "                            j.put(\"apkEpoch\", KC_APK_BUILD_EPOCH);",
      "                            j.put(\"nativeRev\", KC_NATIVE_REV);",
      "                            j.put(\"liveEpoch\", liveEp);",
      "                            j.put(\"liveVer\", liveVer != null ? liveVer : \"\");",
      "                            j.put(\"canInstallApk\", canInst);",
      "                            j.put(\"supportsInAppApk\", true);",
      "                            return j.toString();",
      "                        } catch (Throwable e) { return \"{}\"; }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void openInstallPermissionSettings() {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {",
      "                                    Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse(\"package:\" + getPackageName()));",
      "                                    startActivity(i);",
      "                                }",
      "                            } catch (Throwable ignored) {}",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String downloadAndInstallApk(final String apkUrl, final String verStr) {",
      "                        try {",
      "                            if (apkUrl == null || !apkUrl.startsWith(\"https://\")) return \"ERR:bad_url\";",
      "                            if (kcApkDownloading) return \"BUSY\";",
      "                            kcApkDownloading = true;",
      "                            new Thread(new Runnable() {",
      "                                @Override",
      "                                public void run() {",
      "                                    HttpURLConnection conn = null;",
      "                                    InputStream is = null;",
      "                                    FileOutputStream fos = null;",
      "                                    java.io.FileInputStream fisCheck = null;",
      "                                    File tmpApk = null;",
      "                                    boolean renamedOk = false;",
      "                                    try {",
      "                                        kcEmitApkProgress(\"downloading\", 2, \"अपडेट पैकेज सर्वर से जुड़ रहा है…\");",
      "                                        String curUrl = apkUrl + (apkUrl.contains(\"?\") ? \"&t=\" : \"?t=\") + System.currentTimeMillis();",
      "                                        int code = 0;",
      "                                        for (int hop = 0; hop < 7; hop++) {",
      "                                            URL u = new URL(curUrl);",
      "                                            conn = (HttpURLConnection) u.openConnection();",
      "                                            conn.setInstanceFollowRedirects(false);",
      "                                            conn.setConnectTimeout(20000);",
      "                                            conn.setReadTimeout(60000);",
      "                                            conn.setRequestProperty(\"User-Agent\", \"KavyaChaupal-Android-Updater/1.0.0\");",
      "                                            conn.setRequestProperty(\"Cache-Control\", \"no-cache\");",
      "                                            code = conn.getResponseCode();",
      "                                            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {",
      "                                                String loc = conn.getHeaderField(\"Location\");",
      "                                                conn.disconnect(); conn = null;",
      "                                                if (loc == null || loc.length() == 0) throw new Exception(\"Redirect location missing\");",
      "                                                curUrl = new URL(u, loc).toString();",
      "                                                continue;",
      "                                            }",
      "                                            break;",
      "                                        }",
      "                                        if (code < 200 || code >= 300) throw new Exception(\"HTTP \" + code);",
      "                                        long totalLen = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) ? conn.getContentLengthLong() : (long) conn.getContentLength();",
      "                                        File updDir = new File(getCacheDir(), \"kc_apk_updates\");",
      "                                        if (!updDir.exists()) updDir.mkdirs();",
      "                                        tmpApk = new File(updDir, \"KavyaChaupal-update.apk.tmp\");",
      "                                        File finalApk = new File(updDir, \"KavyaChaupal-update.apk\");",
      "                                        is = conn.getInputStream();",
      "                                        fos = new FileOutputStream(tmpApk);",
      "                                        byte[] buf = new byte[32768];",
      "                                        long done = 0;",
      "                                        int r;",
      "                                        int lastPct = 2;",
      "                                        long lastUiTs = 0;",
      "                                        while ((r = is.read(buf)) != -1) {",
      "                                            fos.write(buf, 0, r);",
      "                                            done += r;",
      "                                            long nowTs = System.currentTimeMillis();",
      "                                            if (totalLen > 0) {",
      "                                                int pct = (int) Math.min(98, Math.max(3, (done * 98L) / totalLen));",
      "                                                if (pct >= lastPct + 2 || (nowTs - lastUiTs) > 350L) {",
      "                                                    lastPct = pct;",
      "                                                    lastUiTs = nowTs;",
      "                                                    String mbTxt = String.format(\"%.1f / %.1f MB\", done / 1048576.0, totalLen / 1048576.0);",
      "                                                    kcEmitApkProgress(\"downloading\", pct, \"डाउनलोड हो रहा है: \" + pct + \"% (\" + mbTxt + \")\");",
      "                                                }",
      "                                            } else if ((nowTs - lastUiTs) > 450L) {",
      "                                                lastUiTs = nowTs;",
      "                                                String mbTxt = String.format(\"%.1f MB\", done / 1048576.0);",
      "                                                kcEmitApkProgress(\"downloading\", 50, \"डाउनलोड हो रहा है: \" + mbTxt);",
      "                                            }",
      "                                        }",
      "                                        fos.flush();",
      "                                        fos.close(); fos = null;",
      "                                        is.close(); is = null;",
      "                                        if (done < 1500000L) throw new Exception(\"APK फ़ाइल अधूरी है (\" + done + \" bytes)\");",
      "                                        fisCheck = new java.io.FileInputStream(tmpApk);",
      "                                        byte[] hdr = new byte[4];",
      "                                        int hr = fisCheck.read(hdr);",
      "                                        fisCheck.close(); fisCheck = null;",
      "                                        if (hr < 4 || hdr[0] != 0x50 || hdr[1] != 0x4B) throw new Exception(\"अमान्य APK पैकेज\");",
      "                                        if (finalApk.exists()) finalApk.delete();",
      "                                        if (!tmpApk.renameTo(finalApk)) throw new Exception(\"फ़ाइल सुरक्षित करने में त्रुटि\");",
      "                                        renamedOk = true;",
      "                                        kcEmitApkProgress(\"verifying\", 99, \"पैकेज सत्यापित ✓ — इंस्टॉलर खुल रहा है…\");",
      "                                        kcLaunchApkInstaller(finalApk);",
      "                                    } catch (final Throwable ex) {",
      "                                        kcEmitApkProgress(\"error\", 0, (ex.getMessage() != null ? ex.getMessage() : \"डाउनलोड विफल\"));",
      "                                    } finally {",
      "                                        if (fisCheck != null) { try { fisCheck.close(); } catch (Throwable ignored) {} }",
      "                                        if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }",
      "                                        if (is != null) { try { is.close(); } catch (Throwable ignored) {} }",
      "                                        if (!renamedOk && tmpApk != null && tmpApk.exists()) { try { tmpApk.delete(); } catch (Throwable ignored) {} }",
      "                                        kcApkDownloading = false;",
      "                                        if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }",
      "                                    }",
      "                                }",
      "                            }).start();",
      "                            return \"STARTED\";",
      "                        } catch (Throwable ex) {",
      "                            kcApkDownloading = false;",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String installUpdateFromUrl(final String downloadUrl, final String epochStr, final String verStr) {",
      "                        try {",
      "                            final long newEp = Long.parseLong(epochStr);",
      "                            if (downloadUrl == null || !downloadUrl.startsWith(\"https://\")) return \"ERR:bad_url\";",
      "                            if (kcOtaDownloading) return \"BUSY\";",
      "                            kcOtaDownloading = true;",
      "                            new Thread(new Runnable() {",
      "                                @Override",
      "                                public void run() {",
      "                                    HttpURLConnection conn = null;",
      "                                    InputStream is = null;",
      "                                    FileOutputStream fos = null;",
      "                                    File tmpFile = null;",
      "                                    boolean renamedOk = false;",
      "                                    try {",
      "                                        String curOtaUrl = downloadUrl;",
      "                                        int code = 0;",
      "                                        for (int hop = 0; hop < 7; hop++) {",
      "                                            URL u = new URL(curOtaUrl);",
      "                                            conn = (HttpURLConnection) u.openConnection();",
      "                                            conn.setInstanceFollowRedirects(false);",
      "                                            conn.setConnectTimeout(15000);",
      "                                            conn.setReadTimeout(30000);",
      "                                            conn.setRequestProperty(\"Cache-Control\", \"no-cache\");",
      "                                            code = conn.getResponseCode();",
      "                                            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {",
      "                                                String loc = conn.getHeaderField(\"Location\");",
      "                                                conn.disconnect(); conn = null;",
      "                                                if (loc == null || loc.length() == 0) throw new Exception(\"redirect_missing\");",
      "                                                curOtaUrl = new URL(u, loc).toString();",
      "                                                continue;",
      "                                            }",
      "                                            break;",
      "                                        }",
      "                                        if (code < 200 || code >= 300) throw new Exception(\"HTTP \" + code);",
      "                                        is = conn.getInputStream();",
      "                                        ByteArrayOutputStream baos = new ByteArrayOutputStream();",
      "                                        byte[] buf = new byte[16384];",
      "                                        int r;",
      "                                        while ((r = is.read(buf)) != -1) { baos.write(buf, 0, r); }",
      "                                        is.close(); is = null;",
      "                                        byte[] htmlBytes = baos.toByteArray();",
      "                                        if (htmlBytes.length < 300000) throw new Exception(\"file_too_small\");",
      "                                        String headCheck = new String(htmlBytes, 0, Math.min(htmlBytes.length, 4096), \"UTF-8\");",
      "                                        int tailStart = Math.max(0, htmlBytes.length - 4096);",
      "                                        String tailCheck = new String(htmlBytes, tailStart, htmlBytes.length - tailStart, \"UTF-8\");",
      "                                        if (!headCheck.contains(\"<!DOCTYPE html>\") || !headCheck.contains(\"KC_BUILD_EPOCH\") || !tailCheck.toLowerCase().contains(\"</html>\")) throw new Exception(\"invalid_or_truncated_html\");",
      "                                        final File liveDir = new File(getFilesDir(), \"kc_live_www\");",
      "                                        if (!liveDir.exists()) liveDir.mkdirs();",
      "                                        tmpFile = new File(liveDir, \"index.html.tmp\");",
      "                                        File finalFile = new File(liveDir, \"index.html\");",
      "                                        fos = new FileOutputStream(tmpFile);",
      "                                        fos.write(htmlBytes);",
      "                                        fos.flush();",
      "                                        fos.close(); fos = null;",
      "                                        if (finalFile.exists()) finalFile.delete();",
      "                                        if (!tmpFile.renameTo(finalFile)) throw new Exception(\"rename_failed\");",
      "                                        renamedOk = true;",
      "                                        String[] staticAssets = new String[]{\"manifest.json\", \"icon-512.png\", \"vendor/firebase-app-compat.js\", \"vendor/firebase-firestore-compat.js\", \"vendor/firebase-auth-compat.js\", \"vendor/firebase-storage-compat.js\", \"vendor/firebase-messaging-compat.js\", \"vendor/pdf.min.js\", \"vendor/pdf.worker.min.js\"};",
      "                                        for (String assetName : staticAssets) {",
      "                                            File dstAsset = new File(liveDir, assetName);",
      "                                            if (dstAsset.getParentFile() != null && !dstAsset.getParentFile().exists()) dstAsset.getParentFile().mkdirs();",
      "                                            if (!dstAsset.exists() || dstAsset.length() == 0) {",
      "                                                InputStream ais = null; FileOutputStream aos = null;",
      "                                                try {",
      "                                                    ais = getAssets().open(\"public/\" + assetName);",
      "                                                    aos = new FileOutputStream(dstAsset);",
      "                                                    byte[] ab = new byte[8192]; int ar;",
      "                                                    while ((ar = ais.read(ab)) != -1) aos.write(ab, 0, ar);",
      "                                                    aos.flush();",
      "                                                } catch (Throwable ignoredAsset) {} finally {",
      "                                                    if (aos != null) { try { aos.close(); } catch (Throwable ignored2) {} }",
      "                                                    if (ais != null) { try { ais.close(); } catch (Throwable ignored2) {} }",
      "                                                }",
      "                                            }",
      "                                        }",
      "                                        SharedPreferences sp = getSharedPreferences(\"kc_live_updater\", MODE_PRIVATE);",
      "                                        sp.edit().putLong(\"live_epoch\", newEp).putString(\"live_ver\", verStr != null ? verStr : \"\").apply();",
      "                                        kcLivePathApplied = true;",
      "                                        runOnUiThread(new Runnable() {",
      "                                            @Override",
      "                                            public void run() {",
      "                                                try {",
      "                                                    getBridge().setServerBasePath(liveDir.getAbsolutePath());",
      "                                                } catch (Throwable ignored) {}",
      "                                            }",
      "                                        });",
      "                                    } catch (final Throwable ex) {",
      "                                        runOnUiThread(new Runnable() {",
      "                                            @Override",
      "                                            public void run() {",
      "                                                try {",
      "                                                    String em = (ex.getMessage() != null ? ex.getMessage() : \"error\").replace(\"\\\\\", \"\\\\\\\\\").replace(\"'\", \"\\\\'\").replace(\"\\r\", \" \").replace(\"\\n\", \" \");",
      "                                                    getBridge().getWebView().evaluateJavascript(\"if(window.__kcOnNativeUpdateStatus)window.__kcOnNativeUpdateStatus('error','\" + em + \"');\", null);",
      "                                                } catch (Throwable ignored) {}",
      "                                            }",
      "                                        });",
      "                                    } finally {",
      "                                        if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }",
      "                                        if (is != null) { try { is.close(); } catch (Throwable ignored) {} }",
      "                                        if (!renamedOk && tmpFile != null && tmpFile.exists()) { try { tmpFile.delete(); } catch (Throwable ignored) {} }",
      "                                        kcOtaDownloading = false;",
      "                                        if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }",
      "                                    }",
      "                                }",
      "                            }).start();",
      "                            return \"STARTED\";",
      "                        } catch (Throwable ex) {",
      "                            kcOtaDownloading = false;",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void applyStagedLiveNow() {",
      "                        runOnUiThread(new Runnable() {",
      "                            @Override",
      "                            public void run() {",
      "                                try {",
      "                                    File liveDir = new File(getFilesDir(), \"kc_live_www\");",
      "                                    File liveIdx = new File(liveDir, \"index.html\");",
      "                                    if (kcIsLiveHtmlValid(liveIdx)) {",
      "                                        kcLivePathApplied = true;",
      "                                        getBridge().setServerBasePath(liveDir.getAbsolutePath());",
      "                                    }",
      "                                } catch (Throwable ignored) {}",
      "                            }",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String stageUpdateSilently(final String downloadUrl, final String epochStr, final String verStr) {",
      "                        try {",
      "                            final long newEp = Long.parseLong(epochStr);",
      "                            if (downloadUrl == null || !downloadUrl.startsWith(\"https://\")) return \"ERR:bad_url\";",
      "                            if (kcOtaDownloading) return \"BUSY\";",
      "                            kcOtaDownloading = true;",
      "                            new Thread(new Runnable() {",
      "                                @Override",
      "                                public void run() {",
      "                                    HttpURLConnection conn = null;",
      "                                    InputStream is = null;",
      "                                    FileOutputStream fos = null;",
      "                                    File tmpFile = null;",
      "                                    boolean renamedOk = false;",
      "                                    try {",
      "                                        String curOtaUrl = downloadUrl;",
      "                                        int code = 0;",
      "                                        for (int hop = 0; hop < 7; hop++) {",
      "                                            URL u = new URL(curOtaUrl);",
      "                                            conn = (HttpURLConnection) u.openConnection();",
      "                                            conn.setInstanceFollowRedirects(false);",
      "                                            conn.setConnectTimeout(15000);",
      "                                            conn.setReadTimeout(35000);",
      "                                            conn.setRequestProperty(\"Cache-Control\", \"no-cache\");",
      "                                            conn.setRequestProperty(\"User-Agent\", \"KavyaChaupal-Android-OTA/1.0.0\");",
      "                                            code = conn.getResponseCode();",
      "                                            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {",
      "                                                String loc = conn.getHeaderField(\"Location\");",
      "                                                conn.disconnect(); conn = null;",
      "                                                if (loc == null || loc.length() == 0) throw new Exception(\"redirect_missing\");",
      "                                                curOtaUrl = new URL(u, loc).toString();",
      "                                                continue;",
      "                                            }",
      "                                            break;",
      "                                        }",
      "                                        if (code < 200 || code >= 300) throw new Exception(\"HTTP \" + code);",
      "                                        is = conn.getInputStream();",
      "                                        java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();",
      "                                        byte[] buf = new byte[16384];",
      "                                        int n;",
      "                                        while ((n = is.read(buf)) != -1) baos.write(buf, 0, n);",
      "                                        byte[] htmlBytes = baos.toByteArray();",
      "                                        if (htmlBytes.length < 300000) throw new Exception(\"file_too_small\");",
      "                                        String headCheck = new String(htmlBytes, 0, Math.min(htmlBytes.length, 4096), \"UTF-8\");",
      "                                        int tailStart = Math.max(0, htmlBytes.length - 4096);",
      "                                        String tailCheck = new String(htmlBytes, tailStart, htmlBytes.length - tailStart, \"UTF-8\");",
      "                                        if (!headCheck.contains(\"<!DOCTYPE html>\") || !headCheck.contains(\"KC_BUILD_EPOCH\") || !tailCheck.toLowerCase().contains(\"</html>\")) throw new Exception(\"invalid_or_truncated_html\");",
      "                                        File liveDir = new File(getFilesDir(), \"kc_live_www\");",
      "                                        if (!liveDir.exists()) liveDir.mkdirs();",
      "                                        tmpFile = new File(liveDir, \"index.html.tmp\");",
      "                                        File finalFile = new File(liveDir, \"index.html\");",
      "                                        fos = new FileOutputStream(tmpFile);",
      "                                        fos.write(htmlBytes);",
      "                                        fos.flush();",
      "                                        fos.close(); fos = null;",
      "                                        if (finalFile.exists()) finalFile.delete();",
      "                                        if (!tmpFile.renameTo(finalFile)) throw new Exception(\"rename_failed\");",
      "                                        renamedOk = true;",
      "                                        String[] staticAssets = new String[]{\"manifest.json\", \"icon-512.png\", \"vendor/firebase-app-compat.js\", \"vendor/firebase-firestore-compat.js\", \"vendor/firebase-auth-compat.js\", \"vendor/firebase-storage-compat.js\", \"vendor/firebase-messaging-compat.js\", \"vendor/pdf.min.js\", \"vendor/pdf.worker.min.js\"};",
      "                                        for (String assetName : staticAssets) {",
      "                                            File dstAsset = new File(liveDir, assetName);",
      "                                            if (dstAsset.getParentFile() != null && !dstAsset.getParentFile().exists()) dstAsset.getParentFile().mkdirs();",
      "                                            if (!dstAsset.exists() || dstAsset.length() == 0) {",
      "                                                InputStream ais = null; FileOutputStream aos = null;",
      "                                                try {",
      "                                                    ais = getAssets().open(\"public/\" + assetName);",
      "                                                    aos = new FileOutputStream(dstAsset);",
      "                                                    byte[] ab = new byte[8192]; int ar;",
      "                                                    while ((ar = ais.read(ab)) != -1) aos.write(ab, 0, ar);",
      "                                                    aos.flush();",
      "                                                } catch (Throwable ignoredAsset) {} finally {",
      "                                                    if (aos != null) { try { aos.close(); } catch (Throwable ignored2) {} }",
      "                                                    if (ais != null) { try { ais.close(); } catch (Throwable ignored2) {} }",
      "                                                }",
      "                                            }",
      "                                        }",
      "                                        SharedPreferences sp = getSharedPreferences(\"kc_live_updater\", MODE_PRIVATE);",
      "                                        sp.edit().putLong(\"live_epoch\", newEp).putString(\"live_ver\", verStr != null ? verStr : \"\").apply();",
      "                                        final String safeV = (verStr != null ? verStr : \"\").replace(\"'\", \"\");",
      "                                        runOnUiThread(new Runnable() {",
      "                                            @Override",
      "                                            public void run() {",
      "                                                try {",
      "                                                    getBridge().getWebView().evaluateJavascript(\"if(window.__kcOnNativeOtaStaged)window.__kcOnNativeOtaStaged('\" + safeV + \"','\" + newEp + \"');\", null);",
      "                                                } catch (Throwable ignored) {}",
      "                                            }",
      "                                        });",
      "                                    } catch (Throwable ignoredSilent) {",
      "                                    } finally {",
      "                                        if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }",
      "                                        if (is != null) { try { is.close(); } catch (Throwable ignored) {} }",
      "                                        if (!renamedOk && tmpFile != null && tmpFile.exists()) { try { tmpFile.delete(); } catch (Throwable ignored) {} }",
      "                                        kcOtaDownloading = false;",
      "                                        if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }",
      "                                    }",
      "                                }",
      "                            }).start();",
      "                            return \"STARTED\";",
      "                        } catch (Throwable ex) {",
      "                            kcOtaDownloading = false;",
      "                            return \"ERR:\" + ex.getMessage();",
      "                        }",
      "                    }",
      "                }, \"KCAppUpdater\");",
      "                getBridge().getWebView().addJavascriptInterface(new Object() {",
      "                    @JavascriptInterface",
      "                    public String getStatusJson() {",
      "                        try {",
      "                            JSONObject j = new JSONObject();",
      "                            boolean postOk = true;",
      "                            if (Build.VERSION.SDK_INT >= 33) {",
      "                                postOk = ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;",
      "                            }",
      "                            boolean fsiOk = true;",
      "                            if (Build.VERSION.SDK_INT >= 34) {",
      "                                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);",
      "                                fsiOk = (nm == null) || nm.canUseFullScreenIntent();",
      "                            }",
      "                            boolean batOk = true;",
      "                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {",
      "                                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);",
      "                                batOk = (pm == null) || pm.isIgnoringBatteryOptimizations(getPackageName());",
      "                            }",
      "                            SharedPreferences sp = getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE);",
      "                            String tk = sp.getString(\"fcm_token\", \"\");",
      "                            if (tk == null || tk.length() < 10) kcFetchNativeFcmTokenAsync();",
      "                            j.put(\"postNotifications\", postOk);",
      "                            j.put(\"fullScreenIntent\", fsiOk);",
      "                            j.put(\"batteryUnrestricted\", batOk);",
      "                            j.put(\"fcmToken\", tk != null ? tk : \"\");",
      "                            boolean callChMuted = false;",
      "                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {",
      "                                try {",
      "                                    NotificationManager nmCh = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);",
      "                                    if (nmCh != null) {",
      "                                        android.app.NotificationChannel chObj = nmCh.getNotificationChannel(KavyaNotificationHelper.CH_CALLS);",
      "                                        if (chObj != null && chObj.getImportance() == NotificationManager.IMPORTANCE_NONE) callChMuted = true;",
      "                                    }",
      "                                } catch (Throwable ignored) {}",
      "                            }",
      "                            j.put(\"callChannelMuted\", callChMuted);",
      "                            j.put(\"lastRingAt\", sp.getLong(\"last_ring_at\", 0L));",
      "                            j.put(\"sdkInt\", Build.VERSION.SDK_INT);",
      "                            j.put(\"manufacturer\", Build.MANUFACTURER != null ? Build.MANUFACTURER : \"\");",
      "                            return j.toString();",
      "                        } catch (Throwable ex) {",
      "                            return \"{}\";",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String getFcmToken() {",
      "                        SharedPreferences sp = getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE);",
      "                        String tk = sp.getString(\"fcm_token\", \"\");",
      "                        kcFetchNativeFcmTokenAsync();",
      "                        return tk != null ? tk : \"\";",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void forceRefreshFcmToken() {",
      "                        try {",
      "                            getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE).edit().remove(\"fcm_token\").apply();",
      "                            FirebaseMessaging.getInstance().deleteToken().addOnCompleteListener(t -> {",
      "                                kcFetchNativeFcmTokenAsync();",
      "                            });",
      "                        } catch (Throwable ignored) {",
      "                            kcFetchNativeFcmTokenAsync();",
      "                        }",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void requestNotificationPermission() {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                if (Build.VERSION.SDK_INT >= 33) {",
      "                                    ActivityCompat.requestPermissions(MainActivity.this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9041);",
      "                                }",
      "                                KavyaNotificationHelper.ensureChannels(MainActivity.this);",
      "                                kcFetchNativeFcmTokenAsync();",
      "                            } catch (Throwable ignored) {}",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void openFullScreenIntentSettings() {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                if (Build.VERSION.SDK_INT >= 34) {",
      "                                    Intent i = new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT);",
      "                                    i.setData(Uri.parse(\"package:\" + getPackageName()));",
      "                                    startActivity(i);",
      "                                    return;",
      "                                }",
      "                            } catch (Throwable ignored) {}",
      "                            openAutostartSettings();",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void requestBatteryUnrestricted() {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {",
      "                                    Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);",
      "                                    i.setData(Uri.parse(\"package:\" + getPackageName()));",
      "                                    startActivity(i);",
      "                                    return;",
      "                                }",
      "                            } catch (Throwable ignored) {}",
      "                            try {",
      "                                Intent i2 = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);",
      "                                startActivity(i2);",
      "                            } catch (Throwable ignored) {}",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void openAutostartSettings() {",
      "                        runOnUiThread(() -> {",
      "                            String[][] cands = new String[][]{",
      "                                {\"com.miui.securitycenter\", \"com.miui.permcenter.autostart.AutoStartManagementActivity\"},",
      "                                {\"com.coloros.safecenter\", \"com.coloros.safecenter.permission.startup.StartupAppListActivity\"},",
      "                                {\"com.oplus.safecenter\", \"com.oplus.safecenter.permission.startup.StartupAppListActivity\"},",
      "                                {\"com.vivo.permissionmanager\", \"com.vivo.permissionmanager.activity.BgStartUpManagerActivity\"},",
      "                                {\"com.iqoo.secure\", \"com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity\"}",
      "                            };",
      "                            for (String[] pair : cands) {",
      "                                try {",
      "                                    Intent i = new Intent();",
      "                                    i.setComponent(new ComponentName(pair[0], pair[1]));",
      "                                    startActivity(i);",
      "                                    return;",
      "                                } catch (Throwable ignored) {}",
      "                            }",
      "                            try {",
      "                                Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);",
      "                                fallback.setData(Uri.parse(\"package:\" + getPackageName()));",
      "                                startActivity(fallback);",
      "                            } catch (Throwable ignored) {}",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void openChannelSettings(final String channelId) {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {",
      "                                    Intent i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS);",
      "                                    i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());",
      "                                    i.putExtra(Settings.EXTRA_CHANNEL_ID, (channelId != null && channelId.length() > 0) ? channelId : KavyaNotificationHelper.CH_CALLS);",
      "                                    startActivity(i);",
      "                                    return;",
      "                                }",
      "                            } catch (Throwable ignored) {}",
      "                            try {",
      "                                Intent i2 = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);",
      "                                i2.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());",
      "                                startActivity(i2);",
      "                            } catch (Throwable ignored) {}",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void showIncomingCallNow(final String roomId, final String callerName, final String callType) {",
      "                        runOnUiThread(() -> {",
      "                            try {",
      "                                String safeRoom = (roomId != null) ? roomId.trim() : \"\";",
      "                                String safeCaller = (callerName != null && callerName.trim().length() > 0) ? callerName.trim() : \"काव्य चौपाल सदस्य\";",
      "                                String safeType = (callType != null && callType.trim().length() > 0) ? callType.trim() : \"audio\";",
      "                                SharedPreferences sp = getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE);",
      "                                String prevRoom = sp.getString(\"last_ring_room_id\", \"\");",
      "                                long prevAt = sp.getLong(\"last_ring_at\", 0L);",
      "                                if (safeRoom.length() > 0 && !\"test_call_demo\".equals(safeRoom) && safeRoom.equals(prevRoom) && (System.currentTimeMillis() - prevAt) < 15000L && KavyaIncomingCallService.isRingingNow) {",
      "                                    return;",
      "                                }",
      "                                sp.edit().putString(\"last_ring_room_id\", safeRoom).putString(\"last_ring_caller\", safeCaller).putLong(\"last_ring_at\", System.currentTimeMillis()).apply();",
      "                                KavyaNotificationHelper.showIncomingCallNotificationNow(MainActivity.this, safeRoom, safeCaller, safeType);",
      "                                Intent svc = new Intent(MainActivity.this, KavyaIncomingCallService.class);",
      "                                svc.setAction(KavyaIncomingCallService.ACTION_START);",
      "                                svc.putExtra(\"roomId\", safeRoom);",
      "                                svc.putExtra(\"callerName\", safeCaller);",
      "                                svc.putExtra(\"callType\", safeType);",
      "                                svc.putExtra(\"fromFcm\", true);",
      "                                try {",
      "                                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {",
      "                                        startForegroundService(svc);",
      "                                    } else {",
      "                                        startService(svc);",
      "                                    }",
      "                                } catch (Throwable ignored) {}",
      "                            } catch (Throwable ignored) {}",
      "                        });",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void testIncomingCallRing(final String callerName, final String callType) {",
      "                        String safeCaller = (callerName != null && callerName.length() > 0) ? callerName : \"काव्य चौपाल टेस्ट कॉल\";",
      "                        String safeType = (callType != null && callType.length() > 0) ? callType : \"audio\";",
      "                        showIncomingCallNow(\"test_call_demo\", safeCaller, safeType);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void stopIncomingCallRing() {",
      "                        KavyaIncomingCallService.stopRinging(MainActivity.this);",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public void setLoggedInEmail(final String email) {",
      "                        try {",
      "                            String clean = (email != null) ? email.trim().toLowerCase() : \"\";",
      "                            SharedPreferences sp = getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE);",
      "                            String prev = sp.getString(\"user_email\", \"\");",
      "                            if (!clean.equals(prev)) {",
      "                                sp.edit().putString(\"user_email\", clean).apply();",
      "                                FirebaseMessaging.getInstance().subscribeToTopic(\"kc_all_users\");",
      "                            }",
      "                        } catch (Throwable ignored) {}",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public boolean hasPendingCallAction() {",
      "                        return kcPendingNativeActionJson != null && kcPendingNativeActionJson.contains(\"answer_call\");",
      "                    }",
      "",
      "                    @JavascriptInterface",
      "                    public String consumePendingAction() {",
      "                        String res;",
      "                        synchronized (kcActionLock) { res = kcPendingNativeActionJson; kcPendingNativeActionJson = \"\"; }",
      "                        if (res == null || res.length() == 0) {",
      "                            SharedPreferences sp = getSharedPreferences(\"kc_push_prefs\", MODE_PRIVATE);",
      "                            String decRoom = sp.getString(\"pending_decline_room\", \"\");",
      "                            if (decRoom != null && decRoom.length() > 0) {",
      "                                sp.edit().remove(\"pending_decline_room\").apply();",
      "                                try {",
      "                                    JSONObject dObj = new JSONObject();",
      "                                    dObj.put(\"action\", \"decline_call\");",
      "                                    dObj.put(\"roomId\", decRoom);",
      "                                    return dObj.toString();",
      "                                } catch (Throwable ignored) {}",
      "                            }",
      "                        }",
      "                        return res != null ? res : \"\";",
      "                    }",
      "                }, \"KCNativeNotify\");",
      "            }",
      "    }",
      "",
      "    @Override",
      "    public void onStart() {",
      "        super.onStart();",
      "        try {",
      "            if (getWindow() != null && getWindow().getDecorView() != null) {",
      "                getWindow().getDecorView().setBackgroundColor(KC_WARM_BG);",
      "            }",
      "        } catch (Throwable ignored) {}",
      "        kcEnsureNativeBridges();",
      "        if (getBridge() != null && getBridge().getWebView() != null) {",
      "            if (!kcLivePathApplied) {",
      "                kcLivePathApplied = true;",
      "                try {",
      "                    SharedPreferences spBoot = getSharedPreferences(\"kc_live_updater\", MODE_PRIVATE);",
      "                    long savedEp = spBoot.getLong(\"live_epoch\", 0L);",
      "                    File liveDirBoot = new File(getFilesDir(), \"kc_live_www\");",
      "                    File liveIdx = new File(liveDirBoot, \"index.html\");",
      "                    if (savedEp > KC_APK_BUILD_EPOCH && kcIsLiveHtmlValid(liveIdx)) {",
      "                        getBridge().setServerBasePath(liveDirBoot.getAbsolutePath());",
      "                    } else if (savedEp > 0L) {",
      "                        if (liveIdx.exists()) liveIdx.delete();",
      "                        spBoot.edit().clear().apply();",
      "                    }",
      "                } catch (Throwable ignored) {}",
      "            }",
      "            try { getBridge().getWebView().postDelayed(() -> kcFetchNativeFcmTokenAsync(), 1500L); } catch (Throwable ignored) {}",
      "        }",
      "    }",
      "",
      "    private boolean kcIsLiveHtmlValid(File f) {",
      "        if (f == null || !f.exists()) return false;",
      "        long len = f.length();",
      "        if (len < 300000L) return false;",
      "        java.io.RandomAccessFile raf = null;",
      "        try {",
      "            raf = new java.io.RandomAccessFile(f, \"r\");",
      "            int headLen = (int) Math.min(4096L, len);",
      "            byte[] headBuf = new byte[headLen];",
      "            raf.seek(0L);",
      "            raf.readFully(headBuf);",
      "            String head = new String(headBuf, \"UTF-8\");",
      "            if (!head.contains(\"<!DOCTYPE html>\") || !head.contains(\"KC_BUILD_EPOCH\")) return false;",
      "            int tailLen = (int) Math.min(4096L, len);",
      "            byte[] tailBuf = new byte[tailLen];",
      "            raf.seek(Math.max(0L, len - tailLen));",
      "            raf.readFully(tailBuf);",
      "            String tail = new String(tailBuf, \"UTF-8\").toLowerCase();",
      "            return tail.contains(\"</html>\");",
      "        } catch (Throwable ex) {",
      "            return false;",
      "        } finally {",
      "            if (raf != null) { try { raf.close(); } catch (Throwable ignored) {} }",
      "        }",
      "    }",
      "}"
  ]
  with open(main_act, "w", encoding="utf-8") as jf:
      jf.write("\n".join(java_lines) + "\n")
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

# G2) Native Zero-White-Flash Royal Maroon Launch Background in styles.xml (eliminates Android cold-boot white screen!)
styles_xml_path = "android/app/src/main/res/values/styles.xml"
if os.path.exists(styles_xml_path):
    st_xml = open(styles_xml_path, "r", encoding="utf-8").read()
    if "#3B070E" not in st_xml:
        st_xml = re.sub(
            r'(<style\s+name="AppTheme\.NoActionBarLaunch"[^>]*>)(.*?)(</style>)',
            r'\1\n        <item name="android:background">#3B070E</item>\n        <item name="android:windowBackground">#3B070E</item>\n        <item name="android:statusBarColor">#3B070E</item>\n        <item name="android:navigationBarColor">#240509</item>\n    \3',
            st_xml,
            flags=re.S
        )
        st_xml = re.sub(
            r'(<style\s+name="AppTheme\.NoActionBar"[^>]*>)',
            r'\1\n        <item name="android:windowBackground">#3B070E</item>\n        <item name="android:statusBarColor">#5B1118</item>',
            st_xml,
            count=1
        )
        with open(styles_xml_path, "w", encoding="utf-8") as sf_out:
            sf_out.write(st_xml)
        print("Installed Native Zero-White-Flash Royal Maroon windowBackground in styles.xml!")
