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
    if not os.path.exists(p):
        raise SystemExit(f"Missing referenced asset: {p}")
    css = open(p, "r", encoding="utf-8").read()
    css = re.sub(r'</(style)', r'<\/\1', css, flags=re.I)
    return f'<style data-src="{rel}">\n{css}\n</style>'

def inline_js(m):
    rel = m.group(1).split("?")[0].lstrip("./")
    p = os.path.join(WWW, rel)
    if not os.path.exists(p):
        raise SystemExit(f"Missing referenced asset: {p}")
    js = open(p, "r", encoding="utf-8").read()
    js = re.sub(r'</(script)', r'<\/\1', js, flags=re.I)
    return f'<script data-src="{rel}">\n{js}\n</script>'

# [v205 STRICT ASSET INLINE]: Support flexible attribute ordering/spacing & fail if any local ./css/ or ./js/ remains un-inlined!
html = re.sub(r'<link\b(?=[^>]*\brel=["\']stylesheet["\'])[^>]*\bhref=["\'](\./css/[^"\']+)["\'][^>]*/?>', inline_css, html, flags=re.I)
html = re.sub(r'<script\b[^>]*\bsrc=["\'](\./js/[^"\']+)["\'][^>]*>\s*</script>', inline_js, html, flags=re.I)
if re.search(r'(?:href=["\']\./css/|src=["\']\./js/)', html, flags=re.I):
    raise SystemExit("ERROR: Un-inlined local ./css/ or ./js/ asset tag remained in bundled HTML!")

if not is_ota:
    icon_path = os.path.join(WWW, "icon-512.png")
    if os.path.exists(icon_path):
        b64 = base64.b64encode(open(icon_path, "rb").read()).decode("ascii")
        # [v197 ZERO-JS-BLOAT ICON INLINE]: Replace ONLY HTML src/href attributes, never JS code strings!
        html = html.replace('src="./icon-512.png"', f'src="data:image/png;base64,{b64}"')
        html = html.replace('href="./icon-512.png"', f'href="data:image/png;base64,{b64}"')

os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
with open(out_path, "w", encoding="utf-8") as f:
    f.write(html)
print(f"Bundled {'OTA' if is_ota else 'Standalone'} HTML: {out_path} ({len(html):,} chars, {os.path.getsize(out_path):,} bytes)")
