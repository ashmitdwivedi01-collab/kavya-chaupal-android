#!/usr/bin/env python3
"""
Kavya Chaupal v1.0.0 — Modular-to-Single-File HTML & Live OTA Bundler
Usage:
  python3 scripts/bundle-single-html.py                  -> dist/index_standalone.html (with embedded icon)
  python3 scripts/bundle-single-html.py --ota out.html   -> out.html (lightweight live OTA bundle using local ./icon-512.png & ./vendor/)
"""
import os, re, sys, base64

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(ROOT, "www")

is_ota = ("--ota" in sys.argv)
if is_ota:
    idx = sys.argv.index("--ota")
    out_path = sys.argv[idx + 1] if idx + 1 < len(sys.argv) else os.path.join(ROOT, "ota-bundle.html")
    if not os.path.isabs(out_path):
        out_path = os.path.join(ROOT, out_path)
else:
    out_dir = os.path.join(ROOT, "dist")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "index_standalone.html")

with open(os.path.join(WWW, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()

def inline_css(m):
    rel = m.group(1).split("?")[0].lstrip("./")
    p = os.path.join(WWW, rel)
    if os.path.exists(p):
        css = open(p, "r", encoding="utf-8").read()
        return f'<style data-src="{rel}">\n{css}\n</style>'
    return m.group(0)

def inline_js(m):
    rel = m.group(1).split("?")[0].lstrip("./")
    p = os.path.join(WWW, rel)
    if os.path.exists(p):
        js = open(p, "r", encoding="utf-8").read()
        return f'<script data-src="{rel}">\n{js}\n</script>'
    return m.group(0)

html = re.sub(r'<link rel="stylesheet" href="(\./css/[^"]+)"\s*/?>', inline_css, html)
html = re.sub(r'<script defer src="(\./js/[^"]+)"></script>', inline_js, html)

if not is_ota:
    icon_path = os.path.join(WWW, "icon-512.png")
    if os.path.exists(icon_path):
        b64 = base64.b64encode(open(icon_path, "rb").read()).decode("ascii")
        html = html.replace("./icon-512.png", f"data:image/png;base64,{b64}")

os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
with open(out_path, "w", encoding="utf-8") as f:
    f.write(html)
print(f"Bundled {'OTA' if is_ota else 'Standalone'} HTML: {out_path} ({len(html):,} chars, {os.path.getsize(out_path):,} bytes)")
