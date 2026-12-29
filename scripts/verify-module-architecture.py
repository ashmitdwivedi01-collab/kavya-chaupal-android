#!/usr/bin/env python3
"""
Kavya Chaupal — Clean Architecture Verifier (Phase 4)
Validates 8 zero-drift structural contracts across Web JS/CSS, KC_LIFECYCLE, Native Java Bridges & TypeScript Contracts.
Runs in <150ms using Python stdlib only (no npm install required).
"""
import json
import os
import re
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_rel(rel):
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return f.read()


def parse_java_bridges(*java_srcs):
    out = {}
    for java_src in java_srcs:
        for m in re.finditer(r'addJavascriptInterface\(new Object\(\)\s*\{([\s\S]*?)\},\s*"([^"]+)"\);', java_src):
            body, bname = m.group(1), m.group(2)
            out.setdefault(bname, set()).update(re.findall(r'@JavascriptInterface\s+public\s+\S+\s+([A-Za-z0-9_]+)\s*\(', body))
        for m in re.finditer(r'class\s+(Kc(?:Base|Direct)NotifyBridge)[^{]*\{([\s\S]*?)\n    \}', java_src):
            out.setdefault("KCNativeNotify", set()).update(re.findall(r'@JavascriptInterface\s+public\s+\S+\s+([A-Za-z0-9_]+)\s*\(', m.group(2)))
        for m in re.finditer(r'class\s+(KcPlayUpdateBridge)[^{]*\{([\s\S]*?)\n    \}', java_src):
            out.setdefault("KCPlayUpdate", set()).update(re.findall(r'@JavascriptInterface\s+public\s+\S+\s+([A-Za-z0-9_]+)\s*\(', m.group(2)))
    return out


def scan_css_top_dups(css_texts):
    seen = {}
    for ct in css_texts:
        cl = re.sub(r'/\*[\s\S]*?\*/', '', ct)
        depth = 0
        st = 0
        q = None
        for i, ch in enumerate(cl):
            if q:
                if ch == q and (i == 0 or cl[i - 1] != "\\"):
                    q = None
            else:
                if ch in ("'", '"'):
                    q = ch
                elif ch == "{":
                    if depth == 0:
                        hdr = re.sub(r'\s+', ' ', cl[st:i]).strip()
                        if hdr and not hdr.startswith("@"):
                            seen[hdr] = seen.get(hdr, 0) + 1
                    depth += 1
                elif ch == "}":
                    depth = max(0, depth - 1)
                    if depth == 0:
                        st = i + 1
                elif ch == ";" and depth == 0:
                    st = i + 1
    return {k: v for k, v in seen.items() if v > 1}


def main():
    failures = []
    checks = 0

    def check(cond, msg):
        nonlocal checks
        checks += 1
        if not cond:
            failures.append(msg)

    manifest = json.loads(read_rel("scripts/module-manifest.json"))
    idx_html = read_rel("www/index.html")
    pkg = json.loads(read_rel("package.json"))

    # 1. Exact 1:1 Manifest <-> index.html <-> Disk CSS & JS order parity
    man_css = [x["path"] for x in manifest["css"]]
    man_js = [x["path"] for x in manifest["js"]]
    idx_css = [m.group(1).split("?")[0].lstrip("./") for m in re.finditer(r'<link[^>]+href="(\./css/[^"]+)"', idx_html)]
    idx_js = [m.group(1).split("?")[0].lstrip("./") for m in re.finditer(r'<script[^>]+src="(\./js/[^"]+)"', idx_html)]
    disk_css = sorted("css/" + f for f in os.listdir(os.path.join(ROOT, "www/css")) if f.endswith(".css"))
    disk_js = sorted("js/" + f for f in os.listdir(os.path.join(ROOT, "www/js")) if f.endswith(".js"))

    check(man_css == idx_css == disk_css, f"CSS order mismatch: manifest={man_css} vs index={idx_css} vs disk={disk_css}")
    check(man_js == idx_js == disk_js, f"JS order mismatch: manifest({len(man_js)}) vs index({len(idx_js)}) vs disk({len(disk_js)})")

    # 2. Zero Global window.<fn> Monkey-Patching across all 24 modules
    win_defs = defaultdict(list)
    emits = defaultdict(set)
    regs = defaultdict(list)
    all_js_src = {}
    top_fn_defs = defaultdict(list)
    dyn_win_patches = []
    for rel in man_js:
        src = read_rel("www/" + rel)
        bn = os.path.basename(rel)
        all_js_src[bn] = src
        for lno, l in enumerate(src.splitlines(), 1):
            mtf = re.match(r'^(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(', l)
            if mtf:
                top_fn_defs[mtf.group(1)].append(bn)
            if re.search(r'window\[\s*fnName\s*\]\s*=|_v2605Wrapped|__kcV2605Hooked|_kcI18nWrapped', l):
                dyn_win_patches.append(f"{bn}:L{lno}")
            for m in re.finditer(r'(?<![\w.])window\.([A-Za-z_$][A-Za-z0-9_$]*)\s*=(?!=)', l):
                sym = m.group(1)
                if sym.startswith(("_", "KC_")):
                    continue
                aft = l[m.end():].strip()
                if (re.match(r'^(?:async\s+)?function\b', aft) or re.match(r'^(?:async\s+)?\([^)]*\)\s*=>', aft) or re.match(r'^(?:window\.)?[A-Za-z_$][A-Za-z0-9_$]*\s*;', aft)) and not re.match(r'^(?:true|false|null|undefined|NaN|Infinity)\s*;', aft):
                    win_defs[sym].append(bn)
        for m in re.finditer(r'KC_LIFECYCLE\.(?:emit|pipe)\(\s*"([^"]+)"', src):
            emits[m.group(1)].add(bn)
        for m in re.finditer(r'KC_LIFECYCLE\.register\(\s*"([^"]+)"\s*,\s*"([^"]+)"', src):
            regs[m.group(1)].append((bn, m.group(2)))

    multi_win = {k: v for k, v in win_defs.items() if len(v) > 1}
    top_and_win_shadow = {}
    for sym in set(top_fn_defs.keys()) | set(win_defs.keys()):
        t_list = top_fn_defs.get(sym, [])
        w_list = win_defs.get(sym, [])
        if len(t_list) > 1 or (t_list and w_list and not (len(t_list) == 1 and len(w_list) == 1 and t_list[0] == w_list[0] and re.search(rf"window\.{sym}\s*=\s*{sym}\s*;", all_js_src[t_list[0]]))):
            top_and_win_shadow[sym] = {"top": t_list, "win": w_list}
    check(len(multi_win) == 0, f"Global window.<fn> overwrites found: {multi_win}")
    check(len(top_and_win_shadow) == 0, f"Top-level function overwritten by window.<fn>: {top_and_win_shadow}")
    check(len(dyn_win_patches) == 0, f"Dynamic window[fnName]= or legacy hook monkey-patches found: {dyn_win_patches}")

    # 3. KC_LIFECYCLE 100% Bijection & Manifest Sync
    orphan_regs = sorted(set(regs.keys()) - set(emits.keys()))
    unused_emits = sorted(set(emits.keys()) - set(regs.keys()))
    man_ch = set(manifest["lifecycleChannels"].keys())
    check(not orphan_regs, f"Orphan KC_LIFECYCLE registrations (never emitted): {orphan_regs}")
    check(not unused_emits, f"Unused KC_LIFECYCLE emitters (0 listeners): {unused_emits}")
    check(set(emits.keys()) == man_ch, f"Manifest lifecycleChannels drift: diff={set(emits.keys()) ^ man_ch}")

    # 4. Zero Duplicate Top-Level CSS Selectors, Zero Blur & Budget Compliance
    css_texts = [read_rel("www/" + c) for c in man_css]
    css_dups = scan_css_top_dups(css_texts)
    tot_imp = sum(t.count("!important") for t in css_texts)
    tot_css_bytes = sum(len(t.encode("utf-8")) for t in css_texts)
    budgets = manifest["budgets"]
    check(len(css_dups) <= budgets["maxDuplicateTopCssSelectors"], f"Duplicate CSS selectors: {list(css_dups.items())[:8]}")
    check(tot_imp <= budgets["maxCssImportantCount"], f"CSS !important count {tot_imp} exceeds budget {budgets['maxCssImportantCount']}")
    check(tot_css_bytes <= budgets["maxCssTotalBytes"], f"CSS total bytes {tot_css_bytes} exceeds budget {budgets['maxCssTotalBytes']}")
    check("backdrop-filter: blur(" not in "".join(css_texts), "GPU-heavy backdrop-filter: blur() found in CSS!")
    kf_map = defaultdict(list)
    for _cf, _ct in zip(man_css, css_texts):
        for _km in re.finditer(r'@keyframes\s+([A-Za-z0-9_-]+)', re.sub(r'/\*[\s\S]*?\*/', '', _ct)):
            kf_map[_km.group(1)].append(_cf)
    dup_kf = {k: v for k, v in kf_map.items() if len(v) > 1}
    check(len(dup_kf) == 0, f"Duplicate @keyframes across CSS files: {dup_kf}")

    # 5. Play vs Direct MainActivity @JavascriptInterface Parity + Valid JS->Native Calls
    base_ma_txt = read_rel("native-src/android/java/BaseMainActivity.java")
    play_sub_txt = read_rel("native-src/play/MainActivity.java")
    direct_sub_txt = read_rel("native-src/direct/MainActivity.java")
    check("extends BaseMainActivity" in play_sub_txt and len(play_sub_txt.splitlines()) <= budgets["maxPlayMainActivityLines"], f"Play MainActivity must extend BaseMainActivity and stay <={budgets['maxPlayMainActivityLines']} lines!")
    check("extends BaseMainActivity" in direct_sub_txt and len(direct_sub_txt.splitlines()) <= budgets["maxDirectMainActivityLines"], f"Direct MainActivity must extend BaseMainActivity and stay <={budgets['maxDirectMainActivityLines']} lines!")
    max_js_l = max(len(s.splitlines()) for s in all_js_src.values())
    check(max_js_l <= budgets["maxSingleJsModuleLines"], f"Largest JS module has {max_js_l} lines (budget <= {budgets['maxSingleJsModuleLines']})")
    play_helper_txt = read_rel("native-src/play/KavyaPlayUpdateHelper.java")
    play_b = parse_java_bridges(base_ma_txt, play_sub_txt, play_helper_txt)
    direct_b = parse_java_bridges(base_ma_txt, direct_sub_txt)
    direct_only_bridges = set(manifest["nativeBridges"]["directOnlyBridges"])
    play_only_bridges = set(manifest["nativeBridges"].get("playOnlyBridges", []))
    direct_only_methods = manifest["nativeBridges"]["directOnlyMethods"]
    for _pb in play_only_bridges:
        check(_pb in play_b and _pb not in direct_b, f"Play-only bridge {_pb} missing in Play or leaked into Direct!")

    for bname, d_meths in direct_b.items():
        if bname in direct_only_bridges:
            check(bname not in play_b, f"Direct-only bridge {bname} leaked into Play MainActivity.java!")
            continue
        p_meths = play_b.get(bname, set())
        allowed_diff = set(direct_only_methods.get(bname, []))
        unexpected_missing = (d_meths - p_meths) - allowed_diff
        unexpected_extra = p_meths - d_meths
        check(not unexpected_missing and not unexpected_extra, f"Bridge parity drift on {bname}: missingInPlay={unexpected_missing}, extraInPlay={unexpected_extra}")

    bad_native_calls = []
    for bname, d_meths in direct_b.items():
        for bn, src in all_js_src.items():
            for m in re.finditer(rf'\b{bname}\.([A-Za-z0-9_]+)\s*\(', src):
                if m.group(1) not in d_meths:
                    bad_native_calls.append(f"{bn}->{bname}.{m.group(1)}()")
    check(not bad_native_calls, f"JS calls nonexistent Native bridge method(s): {bad_native_calls}")

    # 6. Version & Metadata Sync across index.html, package.json & module-manifest.json
    m_ver = re.search(r'KC_APP_VERSION\s*=\s*["\']([^"\']+)["\']', idx_html)
    idx_ver = m_ver.group(1) if m_ver else ""
    check(idx_ver == pkg.get("version") == manifest.get("appVersion"), f"Version mismatch: index={idx_ver}, package.json={pkg.get('version')}, manifest={manifest.get('appVersion')}")

    # 7. TypeScript Contract Completeness (`types/kavya-chaupal.d.ts` + `tsconfig.json`)
    dts = read_rel("types/kavya-chaupal.d.ts")
    check(os.path.exists(os.path.join(ROOT, "tsconfig.json")), "Missing tsconfig.json!")
    missing_dts_ch = [ch for ch in sorted(emits.keys()) if f'"{ch}"' not in dts]
    missing_dts_sym = [sym for sym in sorted(win_defs.keys()) if f"    {sym}:" not in dts]
    check(not missing_dts_ch, f"types/kavya-chaupal.d.ts missing lifecycle channels: {missing_dts_ch[:6]}")
    check(not missing_dts_sym, f"types/kavya-chaupal.d.ts missing global APIs: {missing_dts_sym[:8]}")

    # 8. Play Store Clean Boundary Check
    play_full_txt = base_ma_txt + "\n" + play_sub_txt
    check("KCAppUpdater" not in play_full_txt and "REQUEST_INSTALL_PACKAGES" not in play_full_txt, "Banned OTA/APK token leaked into BaseMainActivity or play/MainActivity!")

    # ==========================================================================
    # 6. CROSS-LAYER CONTRACT GATES (v226): JS<->Java Bridges, Worker Routes & Global kc*/ss* Calls
    # ==========================================================================
    _java_all_ji = set()
    _java_texts = {}
    for _jr, _, _jfs in os.walk(os.path.join(ROOT, "native-src")):
        for _jf in _jfs:
            if not _jf.endswith(".java"): continue
            _jp = os.path.join(_jr, _jf)
            _jt = open(_jp, "r", encoding="utf-8").read()
            _java_texts[os.path.relpath(_jp, ROOT)] = _jt
            _jls = _jt.splitlines()
            for _ji_i, _jl in enumerate(_jls):
                if "@JavascriptInterface" in _jl:
                    for _jk in range(_ji_i, min(len(_jls), _ji_i + 4)):
                        _jm = re.search(r'\bpublic\s+[\w<>\[\]]+\s+([A-Za-z0-9_]+)\s*\(', _jls[_jk])
                        if _jm: _java_all_ji.add(_jm.group(1)); break
    _bad_bridges = []
    for _bnm in ("KCAndroidAudio", "KCAndroidMedia", "KCAndroidRtmpLive", "KCAndroidOrientation", "KCNativeNotify", "KCAppUpdater", "KCPlayUpdate"):
        for _fn_b, _src_b in all_js_src.items():
            for _bm in re.finditer(rf'window\.{_bnm}\.([A-Za-z0-9_]+)\s*\(', _src_b):
                if _bm.group(1) not in _java_all_ji: _bad_bridges.append(f"{_fn_b}:{_bnm}.{_bm.group(1)}")
    check(len(_bad_bridges) == 0, f"JS->Java bridge mismatch(es): {_bad_bridges[:8]}")

    _wrk_txt = read_rel("cloudflare-worker/worker.js")
    _wrk_exact = set(re.findall(r'path\s*===\s*"(/[^"]+)"', _wrk_txt))
    _wrk_pref = set(re.findall(r'path\.startsWith\s*\(\s*"(/[^"]+)"', _wrk_txt))
    _bad_routes = []
    for _lbl_w, _src_w in list(all_js_src.items()) + list(_java_texts.items()):
        for _wm in re.finditer(r'(?:ssGetWorkerBaseUrl\(\)|KC_PUSH_WORKER_URL|WORKER_BASE|workers\.dev)\s*\+?\s*["\'](/[^"\'?#\s]+)|(?:ssAuthedWorkerPost|ssSfuApiCall)\(\s*["\'](/[^"\'?#\s]+)["\']', _src_w):
            _wp = _wm.group(1) or _wm.group(2)
            if _wp and _wp != "/" and _wp not in _wrk_exact and not any(_wp.startswith(_pr) for _pr in _wrk_pref):
                _bad_routes.append(f"{_lbl_w}:{_wp}")
    check(len(_bad_routes) == 0, f"JS/Java->Worker unmatched route(s): {_bad_routes[:8]}")

    _all_def_syms = set(top_fn_defs.keys()) | set(win_defs.keys())
    for _src_d in list(all_js_src.values()) + [idx_html, read_rel("native-src/play/ota-stub.js")]:
        for _dm in re.finditer(r'(?<![\w.])window\.([A-Za-z_$][A-Za-z0-9_$]*)\s*=(?!=)', _src_d): _all_def_syms.add(_dm.group(1))
        for _dm2 in re.finditer(r'(?:^|\n)(?:var|let|const)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b', _src_d): _all_def_syms.add(_dm2.group(1))
    _bad_win_kc = []
    for _fn_k, _src_k in all_js_src.items():
        for _li_k, _ln_k in enumerate(_src_k.splitlines(), 1):
            if _ln_k.strip().startswith(("//", "*")): continue
            for _km in re.finditer(r'(?<![\w.])window\.((?:kc|ss)[A-Z][A-Za-z0-9_$]*)\s*\(', _ln_k):
                _ks = _km.group(1)
                if _ks not in _all_def_syms and f"typeof window.{_ks}" not in _ln_k:
                    _bad_win_kc.append(f"{_fn_k}:L{_li_k}:window.{_ks}()")
    check(len(_bad_win_kc) == 0, f"Unguarded call(s) to non-existent window.kc*/ss*(): {_bad_win_kc[:8]}")

    if failures:
        print(f"❌ ARCHITECTURE VERIFIER FAILED ({len(failures)} violation(s) / {checks} checks):")
        for f in failures:
            print("  -", f)
        return 1

    print(
        f"✅ KAVYA CHAUPAL ARCHITECTURE VERIFIER PASSED ALL {checks} CONTRACTS! "
        f"(26 JS • {len(win_defs)} single-owner APIs • 0 overwrites • {len(emits)} lifecycle channels • "
        f"5 CSS / 0 dupes / {tot_imp} !important • {len(play_b)} Play / {len(direct_b)} Direct bridges)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
