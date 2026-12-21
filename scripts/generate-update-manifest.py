# Auto-extracted from .github/workflows/build-apk.yml Step 10 (Update Manifest Generator)
import os, re, json, datetime, subprocess
s = open("www/index.html", "r", encoding="utf-8").read()
m_ver = re.search(r'KC_APP_VERSION\s*=\s*["\']([^"\']+)["\']', s)
m_ep = re.search(r'KC_BUILD_EPOCH\s*=\s*(\d+)', s)
m_nr = re.search(r'KC_REQUIRED_NATIVE_REV\s*=\s*(\d+)', s)
app_ver = m_ver.group(1) if m_ver else "1.0.0"
build_ep = int(m_ep.group(1)) if m_ep else 1801400000000
native_rev = int(m_nr.group(1)) if m_nr else 100
repo = os.environ.get("GITHUB_REPO", "ashmitdwivedi01-collab/kavya-chaupal-android")
if os.path.exists("scripts/bundle-single-html.py"):
    subprocess.check_call(["python3", "scripts/bundle-single-html.py", "--ota", "ota-bundle.html"])
else:
    with open("www/index.html", "r", encoding="utf-8") as _f:
        _h = _f.read()
    def _icss(m):
        _p = os.path.join("www", m.group(1).split("?")[0].lstrip("./"))
        return f"<style data-src=\"{m.group(1)}\">\n" + open(_p, "r", encoding="utf-8").read() + "\n</style>" if os.path.exists(_p) else m.group(0)
    def _ijs(m):
        _p = os.path.join("www", m.group(1).split("?")[0].lstrip("./"))
        return f"<script data-src=\"{m.group(1)}\">\n" + open(_p, "r", encoding="utf-8").read() + "\n</script>" if os.path.exists(_p) else m.group(0)
    _h = re.sub(r'<link rel="stylesheet" href="(\./css/[^"]+)"\s*/?>', _icss, _h)
    _h = re.sub(r'<script defer src="(\./js/[^"]+)"></script>', _ijs, _h)
    with open("ota-bundle.html", "w", encoding="utf-8") as _of:
        _of.write(_h)
ota_size = os.path.getsize("ota-bundle.html") if os.path.exists("ota-bundle.html") else 0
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