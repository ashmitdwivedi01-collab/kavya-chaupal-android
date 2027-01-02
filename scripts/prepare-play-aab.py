# Auto-extracted from .github/workflows/build-apk.yml Step 9B (Play Store AAB Sanitizer)
import os, re, shutil, base64, subprocess


# 0. Backup ALL Direct-APK files (native + web) so Step 10 Direct APK/OTA stays untouched
shutil.rmtree("/tmp/kc_direct_bak", ignore_errors=True)
bk_pairs = [
  "www/index.html",
  "www/js/01b-core-literature-corner.js",
  "www/js/03-push-pdf-master.js",
  "www/js/11-auth-ota-admin-back.js",
  "android/app/src/main/AndroidManifest.xml",
  "android/app/src/main/res/xml/file_paths.xml",
  "android/app/src/main/java/com/kavyachaupal/app/MainActivity.java",
  "android/app/src/main/java/com/kavyachaupal/app/KavyaIncomingCallService.java",
  "android/app/src/main/java/com/kavyachaupal/app/KavyaOngoingCallService.java",
  "android/app/build.gradle"
]
for p in bk_pairs:
  if os.path.exists(p):
    os.makedirs(os.path.dirname("/tmp/kc_direct_bak/" + p), exist_ok=True); shutil.copyfile(p, "/tmp/kc_direct_bak/" + p)

# 1. Sanitize www/index.html for Google Play Store (ZERO .apk URL, ZERO early OTA document.write, Play-Store About copy!)
idx_p = "www/index.html"
ih = open(idx_p, "r", encoding="utf-8").read()
# [v205 FAIL-FAST SANITIZATION]: Abort immediately if mandatory Play Store flag or OTA markers are missing!
_m_play_ep = re.search(r"window\.KC_BUILD_EPOCH\s*=\s*(\d+);", ih)
_m_play_nr = re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", ih)
if "window.KC_PLAY_STORE_BUILD = false;" not in ih:
  raise SystemExit("ERROR: www/index.html missing required `window.KC_PLAY_STORE_BUILD = false;` marker!")
ih = ih.replace("window.KC_PLAY_STORE_BUILD = false;", "window.KC_PLAY_STORE_BUILD = true;", 1)
ih = re.sub(r'window\.KC_APK_RELEASE_URL\s*=\s*"[^"]*";', 'window.KC_APK_RELEASE_URL = "";', ih)
ih = re.sub(r'\s*<!-- Zero-White-Screen Early OTA Boot Guard -->\s*<script id="kc-early-ota-boot-[^"]*">.*?</script>', '', ih, flags=re.S)
ih = re.sub(r'\s*<script id="kc-fb-cdn-fallback-[^"]*">.*?</script>', '', ih, flags=re.S)
ih = re.sub(r'\s+onerror="var s=document\.createElement\([^"]*"', '', ih)
ih = re.sub(
  r'(<div id="kc-about-upd-status"[^>]*>).*?(</div>)',
  r'\1यह आधिकारिक Google Play Store संस्करण है — सभी अपडेट सीधे Google Play से सुरक्षित प्राप्त होते हैं।\2',
  ih,
  count=1,
  flags=re.S
)
ih = ih.replace('>🔍 अपडेट जाँचें</button>', '>▶️ Google Play पर अपडेट देखें</button>')
with open(idx_p, "w", encoding="utf-8") as f:
  f.write(ih)

# 1B. Sanitize www/js/11-auth-ota-admin-back.js (ZERO .apk URLs, ZERO GitHub raw code fetch, ZERO OTA document.write in .aab!)
j11_p = "www/js/11-auth-ota-admin-back.js"
j11_src = open(j11_p, "r", encoding="utf-8").read()
j11_src = re.sub(r'window\.KC_APK_RELEASE_URL\s*=\s*"[^"]*";', 'window.KC_APK_RELEASE_URL = "";', j11_src)
j11_src = re.sub(r'\s*var OTA_DB_NAME = "[^"]*";\s*var OTA_STORE_NAME = "[^"]*";', '', j11_src)
s0_m = "  // ==================== 0. INDEXEDDB PERSISTENT FORWARD-ONLY OTA ENGINE ===================="
s0_end = "  function isCapNative()"
if s0_m not in j11_src or s0_end not in j11_src:
  raise SystemExit("ERROR: 11-auth-ota-admin-back.js missing s0_m/s0_end OTA markers — refusing silent skip!")
j11_src = j11_src[:j11_src.index(s0_m)] + "  // Play Store Build: Zero IndexedDB OTA / Zero Dynamic Code Loading\n\n" + j11_src[j11_src.index(s0_end):]
s5_m = "  // ==================== 5. DUAL IN-APP AUTO-UPDATER"
s6_m = "  // ==================== 6. NATIVE CALL RINGING & FCM PUSH ENGINE"
if s5_m not in j11_src or s6_m not in j11_src:
  raise SystemExit("ERROR: 11-auth-ota-admin-back.js missing s5_m/s6_m updater markers — refusing silent skip!")
play_stub = open("native-src/play/ota-stub.js", "r", encoding="utf-8").read()
j11_src = j11_src[:j11_src.index(s5_m)] + play_stub + "\n" + j11_src[j11_src.index(s6_m):]
with open(j11_p, "w", encoding="utf-8") as f:
  f.write(j11_src)

# 1C. Sanitize www/js/01b-core-literature-corner.js & www/js/03-push-pdf-master.js (ZERO external PDF.js CDN URLs or script injection in Play .aab!)
for _pdf_js_p in ["www/js/01b-core-literature-corner.js", "www/js/03-push-pdf-master.js"]:
  if os.path.exists(_pdf_js_p):
    _ptxt = open(_pdf_js_p, "r", encoding="utf-8").read()
    _ptxt = re.sub(
      r'/\*\s*KC_DIRECT_ONLY_START\s*\*/.*?/\*\s*KC_DIRECT_ONLY_END\s*\*/',
      '/* Play Store Build: 100% offline ./vendor/pdf.min.js — zero external CDN script injection */',
      _ptxt,
      flags=re.S
    )
    _ptxt = re.sub(
      r'if\s*\(tries === 4 && !window\.KC_PLAY_STORE_BUILD && !document\.getElementById\("kc-pdfjs-fallback-script"\)\)\s*\{.*?catch\s*\(e\)\s*\{\}\s*\n\s*\}',
      '/* Play Store Build: 100% offline ./vendor/pdf.min.js — zero external CDN script injection */',
      _ptxt,
      flags=re.S
    )
    _ptxt = _ptxt.replace(
      '(window.KC_PLAY_STORE_BUILD || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) ? "./vendor/pdf.worker.min.js" : "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"',
      '"./vendor/pdf.worker.min.js"'
    )
    with open(_pdf_js_p, "w", encoding="utf-8") as _pf:
      _pf.write(_ptxt)

# 2. Install 100% Play-Clean MainActivity.java (ZERO sideloading / OTA / battery exemption bytecode!)
ma_p = "android/app/src/main/java/com/kavyachaupal/app/MainActivity.java"
play_ma_src = open("native-src/play/MainActivity.java", "r", encoding="utf-8").read()
if _m_play_ep:
  play_ma_src = re.sub(r"(KC_APK_BUILD_EPOCH\s*=\s*)\d+L", lambda m: m.group(1) + _m_play_ep.group(1) + "L", play_ma_src)
if _m_play_nr:
  play_ma_src = re.sub(r"(KC_NATIVE_REV\s*=\s*)\d+", lambda m: m.group(1) + _m_play_nr.group(1), play_ma_src)
with open(ma_p, "w", encoding="utf-8") as f:
  f.write(play_ma_src)
# 2B. Install Official Google Play In-App Updates Helper (Play Store AAB ONLY!)
shutil.copyfile("native-src/play/KavyaPlayUpdateHelper.java", "android/app/src/main/java/com/kavyachaupal/app/KavyaPlayUpdateHelper.java")
_ag_play_dep = "android/app/build.gradle"
if os.path.exists(_ag_play_dep):
  _gdep_txt = open(_ag_play_dep, "r", encoding="utf-8").read()
  _play_changed = False
  if "dependencies {" in _gdep_txt:
    if "com.google.android.play:app-update" not in _gdep_txt:
      _gdep_txt = _gdep_txt.replace("dependencies {", "dependencies {\n    implementation 'com.google.android.play:app-update:2.1.0'", 1)
      _play_changed = True
      print("Injected official com.google.android.play:app-update:2.1.0 into Play Store build.gradle")
    if "com.android.installreferrer:installreferrer" not in _gdep_txt:
      _gdep_txt = _gdep_txt.replace("dependencies {", "dependencies {\n    implementation 'com.android.installreferrer:installreferrer:2.2'", 1)
      _play_changed = True
      print("Injected official com.android.installreferrer:installreferrer:2.2 into Play Store build.gradle")
  if _play_changed:
    with open(_ag_play_dep, "w", encoding="utf-8") as _gf_d:
      _gf_d.write(_gdep_txt)

# 3. Clean KavyaIncomingCallService.java (ONLY shortService FGS + official FullScreenIntent, NO background startActivity!)
svc_p = "android/app/src/main/java/com/kavyachaupal/app/KavyaIncomingCallService.java"
if os.path.exists(svc_p):
  svct = open(svc_p, "r", encoding="utf-8").read()
  svct = re.sub(r'startForeground\(KavyaNotificationHelper\.CALL_NOTIF_ID,\s*notif,\s*ServiceInfo\.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK\);', 'startForeground(KavyaNotificationHelper.CALL_NOTIF_ID, notif);', svct)
  # [v197 MARKER-FIRST SANITIZATION]: Strip // KC_DIRECT_ONLY_START ... // KC_DIRECT_ONLY_END cleanly (regex fallback retained)!
  svct = re.sub(r'\s*//\s*KC_DIRECT_ONLY_START.*?//\s*KC_DIRECT_ONLY_END', '', svct, flags=re.S)
  svct = re.sub(r'\s*(?://[^\n]*\n)?\s*try\s*\{[^}]*?Intent fsIntent = new Intent\(this, IncomingCallActivity\.class\);.*?startActivity\(fsIntent\);.*?\}\s*catch\s*\(Throwable ignored\)\s*\{\}', '', svct, flags=re.S)
  with open(svc_p, "w", encoding="utf-8") as f:
    f.write(svct)

# 4. Sanitize AndroidManifest.xml (Strip restricted Play permissions + force-remove transitive BOOT_COMPLETED & AD_ID + strip directBootAware + remove ALL portrait locks for Android 16)
mp = "android/app/src/main/AndroidManifest.xml"
mxml = open(mp, "r", encoding="utf-8").read()
mxml = re.sub(r'\s*<uses-permission android:name="android\.permission\.REQUEST_INSTALL_PACKAGES"\s*/>', '', mxml)
mxml = re.sub(r'\s*<uses-permission android:name="android\.permission\.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS"\s*/>', '', mxml)
# [v192 SWAR-SABHA LISTENER PLAYBACK]: Keep FOREGROUND_SERVICE_MEDIA_PLAYBACK strictly for KavyaOngoingCallService (Swar-Sabha live audio rooms); keep KavyaIncomingCallService strictly shortService!
mxml = re.sub(r'\s*<uses-permission android:name="android\.permission\.RECEIVE_BOOT_COMPLETED"[^>]*/>', '', mxml)
mxml = mxml.replace(' android:directBootAware="true"', '')
mxml = mxml.replace('android:foregroundServiceType="shortService|mediaPlayback"', 'android:foregroundServiceType="shortService"')
mxml = re.sub(r'\s+android:screenOrientation="portrait"', '', mxml)
if 'android.permission.RECEIVE_BOOT_COMPLETED' not in mxml:
  mxml = mxml.replace('<application', '    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" tools:node="remove" />\n\n    <application', 1)
if 'com.google.android.gms.permission.AD_ID' not in mxml:
  mxml = mxml.replace('<application', '    <uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove" />\n\n    <application', 1)
with open(mp, "w", encoding="utf-8") as f:
  f.write(mxml)

# 5. Sanitize file_paths.xml (Scoped storage paths ONLY — remove broad external-path & APK cache paths!)
fp_p = "android/app/src/main/res/xml/file_paths.xml"
if os.path.exists(fp_p):
  with open(fp_p, "w", encoding="utf-8") as f:
    f.write(
      '<?xml version="1.0" encoding="utf-8"?>\n'
      '<paths xmlns:android="http://schemas.android.com/apk/res/android">\n'
      '    <external-files-path name="my_images" path="." />\n'
      '    <cache-path name="my_cache_images" path="." />\n'
      '</paths>\n'
    )

# 6. MANDATORY STATIC BYTECODE, MANIFEST & WEB-ASSET POLICY GATE (Fail fast if ANY banned Play token exists!)
banned_native = [
  "REQUEST_INSTALL_PACKAGES",
  "REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
  "directBootAware",
  "ACTION_MANAGE_UNKNOWN_APP_SOURCES",
  "ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
  "application/vnd.android.package-archive",
  "canRequestPackageInstalls",
  "downloadAndInstallApk",
  "installUpdateFromUrl",
  "stageUpdateSilently",
  "setServerBasePath",
  "KCAppUpdater",
  "SCREEN_DIM_WAKE_LOCK",
  "startActivity(fsIntent)",
  "com.miui.securitycenter",
  "com.coloros.safecenter"
]
banned_web = [
  "KavyaChaupal-latest.apk",
  "ota-bundle",
  "apk-manifest",
  "raw.githubusercontent.com",
  "api.github.com",
  "KCAppUpdater",
  "downloadAndInstallApk",
  "installUpdateFromUrl",
  "stageUpdateSilently",
  "kc_ota_store_db_v1",
  "saveOtaBundleToIdb",
  "loadOtaBundleFromIdb",
  "document.write(",
  "gstatic.com/firebasejs",
  "cdnjs.cloudflare.com",
  "cdn.jsdelivr.net",
  'createElement("script")',
  "createElement('script')"
]
import glob as _pg
violations = []
# [v197 ALL-JAVA PLAY SCAN]: Dynamically scan EVERY .java file under android/app/src/main/java/com/kavyachaupal/app/ (incl. IncomingCallActivity, KavyaNotificationHelper, KavyaCallActionReceiver)!
all_java_files = sorted(_pg.glob("android/app/src/main/java/com/kavyachaupal/app/*.java"))
for sp_file in sorted(set([mp, fp_p] + all_java_files)):
  if not os.path.exists(sp_file): continue
  stxt = open(sp_file, "r", encoding="utf-8").read()
  for tok in banned_native:
    if tok in stxt:
      violations.append(f"{sp_file} contains banned Play Store native token: {tok}")
for wp_file in [idx_p] + sorted(_pg.glob("www/js/*.js")):
  if not os.path.exists(wp_file): continue
  wtxt = open(wp_file, "r", encoding="utf-8").read()
  for tok in banned_web:
    if tok in wtxt:
      violations.append(f"{wp_file} contains banned Play Store web token: {tok}")
mp_txt = open(mp, "r", encoding="utf-8").read()
if os.path.exists(svc_p) and "FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK" in open(svc_p, "r", encoding="utf-8").read():
  violations.append(f"{svc_p} must use shortService ONLY (never FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)")
if 'android:screenOrientation="portrait"' in mp_txt:
  violations.append(f"{mp} still contains hardcoded android:screenOrientation=portrait")
if 'com.google.android.gms.permission.AD_ID' not in mp_txt:
  violations.append(f"{mp} missing AD_ID tools:node=remove guard")
if 'android.permission.RECEIVE_BOOT_COMPLETED" tools:node="remove"' not in mp_txt:
  violations.append(f"{mp} missing RECEIVE_BOOT_COMPLETED tools:node=remove guard")
idx_txt_chk = open(idx_p, "r", encoding="utf-8").read()
for cdn_tok in ["gstatic.com/firebasejs", "cdnjs.cloudflare.com", "cdn.jsdelivr.net"]:
  if cdn_tok in idx_txt_chk:
    violations.append(f"{idx_p} still contains external JS CDN token: {cdn_tok}")
if shutil.which("node"):
  for _mod_js in ["www/js/01b-core-literature-corner.js", "www/js/03-push-pdf-master.js", "www/js/11-auth-ota-admin-back.js"]:
    if os.path.exists(_mod_js):
      _nchk = subprocess.run(["node", "--check", _mod_js], capture_output=True, text=True)
      if _nchk.returncode != 0:
        violations.append(f"{_mod_js} failed node --check after Play sanitization: {(_nchk.stderr or _nchk.stdout).strip()[:200]}")
if violations:
  raise SystemExit("PLAY STORE POLICY GATE FAILED:\n" + "\n".join(violations))
print("PLAY STORE FULL-STACK POLICY GATE PASSED: 0 banned APIs across ALL Native Java, XML & Bundled Web Assets!")

# 7. Official Google Play Release Upload Keystore Signing (via GitHub Secrets)
ks_b64 = (os.environ.get("KEYSTORE_BASE64") or "").strip()
ks_pass = (os.environ.get("KEYSTORE_PASSWORD") or "").strip()
k_alias = (os.environ.get("KEY_ALIAS") or "").strip()
k_pass = (os.environ.get("KEY_PASSWORD") or "").strip()
_ks_vals = {"KEYSTORE_BASE64": ks_b64, "KEYSTORE_PASSWORD": ks_pass, "KEY_ALIAS": k_alias, "KEY_PASSWORD": k_pass}
if any(_ks_vals.values()) and not all(_ks_vals.values()):
  _missing_ks = [k for k, v in _ks_vals.items() if not v]
  raise SystemExit(f"ERROR: Partial Play Store signing secrets configured — missing {_missing_ks}! Refusing to build unsigned AAB.")
if ks_b64 and ks_pass and k_alias and k_pass:
  with open("android/app/play-release.keystore", "wb") as kf:
    kf.write(base64.b64decode(ks_b64))
  ag = "android/app/build.gradle"
  gtxt = open(ag, "r", encoding="utf-8").read()
  if "play-release.keystore" not in gtxt and "signingConfigs {" in gtxt and "buildTypes {" in gtxt:
    rel_sign = (
        "signingConfigs {\n"
        "        release {\n"
        "            storeFile file('play-release.keystore')\n"
        "            storePassword System.getenv('KEYSTORE_PASSWORD')\n"
        "            keyAlias System.getenv('KEY_ALIAS')\n"
        "            keyPassword System.getenv('KEY_PASSWORD')\n"
        "        }"
    )
    bt_idx = gtxt.index("buildTypes {")
    before_bt = gtxt[:bt_idx].replace("signingConfigs {", rel_sign, 1)
    after_bt = re.sub(r'(release\s*\{)', r'\1\n            signingConfig signingConfigs.release', gtxt[bt_idx:], count=1)
    gtxt = before_bt + after_bt
    with open(ag, "w", encoding="utf-8") as gf:
      gf.write(gtxt)
  print("SIGNED MODE: Official Google Play Release Keystore configured -> app-release.aab will be Play-Console ready!")
else:
  print("NOTICE: KEYSTORE_BASE64 secret not configured yet -> building app-release-unsigned.aab. Add the 4 GitHub Secrets (see GOOGLE_PLAY_CONSOLE_GUIDE_HINDI.txt) to auto-sign for Play Console.")