# Auto-extracted from .github/workflows/build-apk.yml Step 10 (Update Manifest Generator)
import os, re, sys, json, datetime, subprocess
s = open("www/index.html", "r", encoding="utf-8").read()
m_ver = re.search(r'KC_APP_VERSION\s*=\s*["\']([^"\']+)["\']', s)
m_ep = re.search(r'KC_BUILD_EPOCH\s*=\s*(\d+)', s)
m_nr = re.search(r'KC_REQUIRED_NATIVE_REV\s*=\s*(\d+)', s)
# [v205 STRICT METADATA & BUNDLER GATE]: Fail loudly if metadata or bundler is missing!
if not m_ver or not m_ep or not m_nr:
    raise SystemExit("ERROR: Failed to parse KC_APP_VERSION, KC_BUILD_EPOCH, or KC_REQUIRED_NATIVE_REV from www/index.html!")
app_ver = m_ver.group(1)
build_ep = int(m_ep.group(1))
native_rev = int(m_nr.group(1))
repo = os.environ.get("GITHUB_REPO", "ashmitdwivedi01-collab/kavya-chaupal-android")
if not os.path.exists("scripts/bundle-single-html.py"):
    raise SystemExit("ERROR: scripts/bundle-single-html.py is required to generate ota-bundle.html!")
subprocess.check_call([sys.executable, "scripts/bundle-single-html.py", "--ota", "ota-bundle.html"])
ota_size = os.path.getsize("ota-bundle.html") if os.path.exists("ota-bundle.html") else 0
# [v197 OTA BUNDLE INTEGRITY GATE]: Abort build if ota-bundle.html is truncated or corrupted!
if ota_size < 300000:
    raise SystemExit(f"ERROR: ota-bundle.html too small ({ota_size} bytes < 300000)!")
_ota_txt = open("ota-bundle.html", "r", encoding="utf-8").read()
if "KC_BUILD_EPOCH" not in _ota_txt or "</html>" not in _ota_txt.lower():
    raise SystemExit("ERROR: ota-bundle.html missing KC_BUILD_EPOCH or </html> closing tag!")
if 'src="./js/' in _ota_txt or 'href="./css/' in _ota_txt:
    raise SystemExit("ERROR: ota-bundle.html still contains un-inlined ./js/ or ./css/ asset tags!")
manifest = {
    "appVersion": app_ver,
    "buildEpoch": build_ep,
    "nativeRev": native_rev,
    "apkUrl": f"https://github.com/{repo}/releases/download/latest-apk/KavyaChaupal-latest.apk",
    "otaUrl": f"https://github.com/{repo}/releases/download/latest-apk/ota-bundle.html",
    "otaSize": ota_size,
    "updatedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
}
with open("update-manifest.json", "w", encoding="utf-8") as mf:
    json.dump(manifest, mf, indent=2, ensure_ascii=False)
with open("release_meta.env", "w", encoding="utf-8") as ef:
    ef.write(f"APP_VER={app_ver}\nNATIVE_REV={native_rev}\n")
print("Generated update-manifest.json (Hybrid OTA + APK):", manifest)
