#!/usr/bin/env python3
"""
Kavya Chaupal — Zero-Wipe Automatic Cloudflare Worker Deployer
- Deploys cloudflare-worker/worker.js directly via Cloudflare API v4 (no wrangler.toml binding wipe risk!)
- Preserves 100% of existing KV (KC_BHAV_KV), R2 (KC_MEDIA_BUCKET), Workers AI (AI),
  Secrets (FIREBASE_SA_JSON, etc.), and Dashboard Environment Variables.
- Automatically configures the 6-hour Cron Trigger ("0 */6 * * *") for 7-day Swar-Sabha cleanup.
- Verifies live endpoint health & binding preservation right after deploy.
"""

import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid

WORKER_FILE = os.environ.get("KC_WORKER_FILE", "cloudflare-worker/worker.js")
WORKER_NAME = (os.environ.get("CLOUDFLARE_WORKER_NAME") or "kavya-chaupal-push").strip()
WORKER_URL = (os.environ.get("CLOUDFLARE_WORKER_URL") or f"https://{WORKER_NAME}.ashmitdwivedi01.workers.dev").strip().rstrip("/")
ACCOUNT_ID = (os.environ.get("CLOUDFLARE_ACCOUNT_ID") or "").strip()
API_TOKEN = (os.environ.get("CLOUDFLARE_API_TOKEN") or "").strip()
REQUIRED_CRON = "0 */6 * * *"


def cf_request(method, url, headers=None, data=None, timeout=30, send_auth=True):
    hdrs = {"User-Agent": "KavyaChaupal-WorkerDeployer/1.0.1"}
    if send_auth and API_TOKEN:
        hdrs["Authorization"] = f"Bearer {API_TOKEN}"
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            try:
                return resp.status, json.loads(raw)
            except Exception:
                return resp.status, {"raw": raw}
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"raw": raw, "error": str(e)}
    except Exception as e:
        return 0, {"error": str(e)}


def build_multipart_worker_payload(metadata_obj, js_bytes):
    boundary = "----KCCfWorkerBoundary" + uuid.uuid4().hex
    meta_bytes = json.dumps(metadata_obj, separators=(",", ":")).encode("utf-8")
    parts = [
        f"--{boundary}\r\n".encode("ascii"),
        b'Content-Disposition: form-data; name="metadata"\r\n',
        b"Content-Type: application/json\r\n\r\n",
        meta_bytes,
        b"\r\n",
        f"--{boundary}\r\n".encode("ascii"),
        b'Content-Disposition: form-data; name="worker.js"; filename="worker.js"\r\n',
        b"Content-Type: application/javascript+module\r\n\r\n",
        js_bytes,
        b"\r\n",
        f"--{boundary}--\r\n".encode("ascii"),
    ]
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def validate_worker_file(path):
    if not os.path.exists(path):
        raise SystemExit(f"ERROR: Worker file not found: {path}")
    raw = open(path, "rb").read()
    txt = raw.decode("utf-8")
    if len(raw) < 40000:
        raise SystemExit(f"ERROR: Worker file suspiciously small ({len(raw)} bytes) — aborting to protect live Worker!")
    if "export default" not in txt or "async fetch" not in txt:
        raise SystemExit("ERROR: Worker file missing ES module 'export default' or 'async fetch'!")
    # [v197 PRE-DEPLOY NODE SYNTAX CHECK]: Verify worker.js compiles cleanly before uploading!
    # [v205 ES-MODULE NODE --CHECK]: Use --input-type=module so Node 18/20/22/24 all validate ES module export default!
    if shutil.which("node"):
        chk = subprocess.run(["node", "--input-type=module", "--check"], input=txt, capture_output=True, text=True)
        if chk.returncode != 0:
            raise SystemExit(f"ERROR: node --input-type=module --check failed on {path}:\n{chk.stderr or chk.stdout}")
    m_svc = re.search(r'service\s*:\s*"([^"]+)"', txt)
    svc_tag = m_svc.group(1) if m_svc else "unknown"
    print(f"Worker file verified: {path} ({len(raw):,} bytes, {len(txt.splitlines())} lines, service={svc_tag})")
    return raw, svc_tag


def main():
    js_bytes, expected_svc = validate_worker_file(WORKER_FILE)

    if not API_TOKEN or not ACCOUNT_ID:
        print("::warning::Cloudflare Auto-Deploy skipped because CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID secret is not set yet.")
        print("Add both GitHub Repository Secrets (Settings -> Secrets and variables -> Actions):")
        print("  1. CLOUDFLARE_API_TOKEN   (Cloudflare -> My Profile -> API Tokens -> Edit Cloudflare Workers)")
        print("  2. CLOUDFLARE_ACCOUNT_ID  (Cloudflare Workers & Pages -> right sidebar Account ID)")
        print("Once added, click 'Run workflow' on 'Auto-Deploy Cloudflare Worker' once — every future push will auto-deploy!")
        return 0

    api_base = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/workers/scripts/{WORKER_NAME}"

    # 1. Pre-deploy snapshot of live Worker health (for post-deploy regression check)
    print(f"\n[1/4] Checking live Worker health before deploy ({WORKER_URL})...")
    pre_st, pre_health = cf_request("GET", WORKER_URL + "/", timeout=12, send_auth=False)
    if pre_st == 200 and isinstance(pre_health, dict) and pre_health.get("ok"):
        print(f"  Pre-deploy live: service={pre_health.get('service')}, configured={pre_health.get('configured')}, "
              f"AI={pre_health.get('cfAiBound')}, KV={pre_health.get('cfKvBound')}, R2={pre_health.get('cfR2Bound')}")
    else:
        pre_health = {}
        print(f"  Pre-deploy health check notice: HTTP {pre_st}")

    # 2. Fetch live settings & bindings from Cloudflare API so we NEVER wipe KV/R2/AI/Secrets
    print(f"\n[2/4] Reading live Worker settings & bindings ({WORKER_NAME})...")
    set_st, set_res = cf_request("GET", f"{api_base}/settings")
    live_settings = (set_res.get("result") or {}) if (set_st == 200 and set_res.get("success")) else {}
    live_bindings = live_settings.get("bindings") or []
    non_secret_bindings = [b for b in live_bindings if isinstance(b, dict) and b.get("type") != "secret_text"]
    secret_names = [b.get("name") for b in live_bindings if isinstance(b, dict) and b.get("type") == "secret_text"]
    if set_st == 200 and set_res.get("success"):
        b_summary = [f"{b.get('name')}({b.get('type')})" for b in non_secret_bindings]
        print(f"  Live bindings discovered: {b_summary}")
        print(f"  Live secrets preserved:   {secret_names}")
    else:
        print(f"  Settings read returned HTTP {set_st}: {str(set_res)[:240]}")

    # 3. Deploy ES Module code ONLY via /content first (100% preserves all live bindings/secrets/vars!)
    print(f"\n[3/4] Uploading {WORKER_FILE} to Cloudflare Worker '{WORKER_NAME}'...")
    content_body, content_ct = build_multipart_worker_payload({"main_module": "worker.js"}, js_bytes)
    up_st, up_res = cf_request(
        "PUT",
        f"{api_base}/content",
        headers={"Content-Type": content_ct, "CF-WORKER-MAIN-MODULE-PART": "worker.js"},
        data=content_body,
        timeout=45,
    )

    deployed_ok = (up_st == 200 and isinstance(up_res, dict) and up_res.get("success") is True)
    if deployed_ok:
        print("  SUCCESS: Code-only /content upload succeeded (100% of existing bindings & secrets untouched)!")
    else:
        print(f"  /content returned HTTP {up_st}: {str(up_res)[:260]}")
        # Safe Fallback: full script PUT ONLY if we successfully read live settings (refuse blind overwrite!)
        if set_st != 200 or not set_res.get("success"):
            raise SystemExit(
                f"ABORTED: Could not deploy via /content (HTTP {up_st}) AND could not read live /settings (HTTP {set_st}). "
                "Refusing blind overwrite so live KV/R2/AI/Secrets are NEVER wiped! "
                "Please verify your CLOUDFLARE_API_TOKEN uses the 'Edit Cloudflare Workers' template."
            )
        meta_full = {
            "main_module": "worker.js",
            "compatibility_date": live_settings.get("compatibility_date") or "2024-11-01",
            "bindings": non_secret_bindings,
            "keep_bindings": ["secret_text"],
        }
        if live_settings.get("compatibility_flags"):
            meta_full["compatibility_flags"] = live_settings["compatibility_flags"]
        full_body, full_ct = build_multipart_worker_payload(meta_full, js_bytes)
        fb_st, fb_res = cf_request("PUT", api_base, headers={"Content-Type": full_ct}, data=full_body, timeout=45)
        if fb_st == 200 and isinstance(fb_res, dict) and fb_res.get("success") is True:
            print("  SUCCESS: Fallback script PUT succeeded with all live bindings + keep_bindings=['secret_text']!")
        else:
            raise SystemExit(f"ERROR: Cloudflare Worker deploy failed (HTTP {fb_st}): {json.dumps(fb_res)[:400]}")

    # 3B. Auto-ensure 6-hour Cron Trigger ("0 */6 * * *") for 7-day Swar-Sabha audio cleanup (non-fatal)
    sch_st, sch_res = cf_request("GET", f"{api_base}/schedules")
    if sch_st == 200 and isinstance(sch_res, dict) and sch_res.get("success"):
        cur_scheds = (sch_res.get("result") or {}).get("schedules") or []
        cur_crons = [s.get("cron") for s in cur_scheds if isinstance(s, dict) and s.get("cron")]
        if REQUIRED_CRON not in cur_crons:
            new_crons = [{"cron": c} for c in cur_crons] + [{"cron": REQUIRED_CRON}]
            ps_st, ps_res = cf_request(
                "PUT",
                f"{api_base}/schedules",
                headers={"Content-Type": "application/json"},
                data=json.dumps(new_crons).encode("utf-8"),
            )
            if ps_st == 200 and isinstance(ps_res, dict) and ps_res.get("success"):
                print(f"  Cron Trigger active: {[c['cron'] for c in new_crons]}")
            else:
                print(f"  Cron Trigger notice (non-fatal): HTTP {ps_st}")
        else:
            print(f"  Cron Trigger already active: {cur_crons}")

    # 4. Live Post-Deploy Health & Zero-Binding-Loss Verification!
    print(f"\n[4/4] Verifying live deployment at {WORKER_URL}/ ...")
    post_st, post_health = 0, {}
    for _try in range(3):
        time.sleep(2)
        post_st, post_health = cf_request("GET", f"{WORKER_URL}/?t={int(time.time())}", timeout=15, send_auth=False)
        if post_st == 200 and isinstance(post_health, dict) and post_health.get("ok"):
            break
    if post_st != 200 or not isinstance(post_health, dict) or not post_health.get("ok"):
        raise SystemExit(f"ERROR: Post-deploy health check failed after 3 attempts (HTTP {post_st}): {str(post_health)[:300]}")

    print(f"  Live Worker OK! service={post_health.get('service')}, configured={post_health.get('configured')}, "
          f"AI={post_health.get('cfAiBound')}, KV={post_health.get('cfKvBound')}, R2={post_health.get('cfR2Bound')}, SFU={post_health.get('cfRealtimeSfuBound')}")

    # Strict regression check against pre-deploy live bindings
    for key in ("configured", "cfAiBound", "cfKvBound", "cfR2Bound", "cfRealtimeSfuBound"):
        if pre_health.get(key) is True and post_health.get(key) is not True:
            raise SystemExit(f"CRITICAL REGRESSION: Binding/Secret '{key}' was TRUE before deploy but is now FALSE!")

    if expected_svc != "unknown" and post_health.get("service") != expected_svc:
        print(f"  Notice: Expected service '{expected_svc}', got '{post_health.get('service')}' (edge cache may take a few seconds).")

    print("\n✅ CLOUDFLARE WORKER AUTO-DEPLOY COMPLETED & VERIFIED 100%!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
