#!/usr/bin/env bash
# Kavya Chaupal — Hardened Offline Vendor SDK Fetcher (Timeouts + Non-Empty + SHA-256 Verify)
# Downloads Firebase 10.12.5, pdf.js 3.11.174, and lamejs 1.2.1 into www/vendor/
# Usage:
#   bash scripts/fetch-vendor-sdk.sh
#   bash scripts/fetch-vendor-sdk.sh --print-hashes
#   REQUIRE_PINNED_VENDOR_SHA256=1 bash scripts/fetch-vendor-sdk.sh
set -euo pipefail

DEST_DIR="www/vendor"
SHA_FILE="scripts/vendor-sdk.sha256"
PRINT_HASHES=0
if [[ "${1:-}" == "--print-hashes" ]]; then
  PRINT_HASHES=1
fi

CURL_OPTS=(-fsSL --retry 3 --connect-timeout 10 --max-time 60)

mkdir -p "$DEST_DIR"

lookup_pin() {
  local fname="$1"
  if [[ ! -f "$SHA_FILE" ]]; then
    echo "PENDING_FIRST_FETCH"
    return 0
  fi
  local pin
  pin="$(awk -v f="$fname" '$1 !~ /^#/ && $2 == f { print $1; exit }' "$SHA_FILE" || true)"
  if [[ -z "$pin" ]]; then
    echo "PENDING_FIRST_FETCH"
  else
    echo "$pin"
  fi
}

compute_sha256() {
  local fpath="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$fpath" | awk '{print tolower($1)}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$fpath" | awk '{print tolower($1)}'
  else
    python3 -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],"rb").read()).hexdigest())' "$fpath"
  fi
}

PENDING_LIST=()

verify_and_install() {
  local fname="$1"
  local tmp_file="$2"
  local out_file="$DEST_DIR/$fname"

  if [[ ! -s "$tmp_file" ]]; then
    rm -f "$tmp_file"
    echo "::error::Downloaded vendor file is missing or empty: $fname" >&2
    exit 1
  fi

  # Guard against captive-portal or CDN HTML error pages returned with HTTP 200
  local head_snip
  head_snip="$(head -c 128 "$tmp_file" | tr '[:upper:]' '[:lower:]' || true)"
  if [[ "$head_snip" == *"<!doctype html"* || "$head_snip" == *"<html"* ]]; then
    rm -f "$tmp_file"
    echo "::error::Downloaded vendor file looks like HTML instead of JS: $fname" >&2
    exit 1
  fi

  local actual_sha expected_sha
  actual_sha="$(compute_sha256 "$tmp_file")"
  expected_sha="$(lookup_pin "$fname" | tr '[:upper:]' '[:lower:]')"

  if [[ "$expected_sha" == "pending_first_fetch" ]]; then
    if [[ "${REQUIRE_PINNED_VENDOR_SHA256:-0}" == "1" ]]; then
      rm -f "$tmp_file"
      echo "::error::Missing pinned SHA-256 for $fname in $SHA_FILE (got $actual_sha)" >&2
      exit 1
    fi
    PENDING_LIST+=("$actual_sha  $fname")
  elif [[ "$expected_sha" =~ ^[0-9a-f]{64}$ ]]; then
    if [[ "$actual_sha" != "$expected_sha" ]]; then
      rm -f "$tmp_file"
      echo "::error::SHA-256 mismatch for $fname! expected=$expected_sha actual=$actual_sha" >&2
      exit 1
    fi
  else
    rm -f "$tmp_file"
    echo "::error::Invalid SHA-256 entry in $SHA_FILE for $fname: $expected_sha" >&2
    exit 1
  fi

  mv -f "$tmp_file" "$out_file"
  if [[ "$PRINT_HASHES" -eq 1 ]]; then
    echo "$actual_sha  $fname"
  else
    ls -lh "$out_file"
  fi
}

fetch_one() {
  local fname="$1"
  local primary_url="$2"
  local fallback_url="${3:-}"
  local tmp_file
  tmp_file="$(mktemp "${DEST_DIR}/.${fname}.XXXXXX")"
  trap 'rm -f "$tmp_file"' RETURN

  if [[ -n "${KC_VENDOR_LOCAL_FIXTURE_DIR:-}" ]]; then
    cp "$KC_VENDOR_LOCAL_FIXTURE_DIR/$fname" "$tmp_file"
  elif ! curl "${CURL_OPTS[@]}" "$primary_url" -o "$tmp_file"; then
    if [[ -n "$fallback_url" ]]; then
      echo "Primary URL failed for $fname, trying fallback mirror..." >&2
      curl "${CURL_OPTS[@]}" "$fallback_url" -o "$tmp_file"
    else
      echo "::error::Failed to download $fname from $primary_url" >&2
      exit 1
    fi
  fi

  verify_and_install "$fname" "$tmp_file"
  trap - RETURN
}

for f in \
  firebase-app-compat.js \
  firebase-firestore-compat.js \
  firebase-auth-compat.js \
  firebase-storage-compat.js \
  firebase-messaging-compat.js; do
  fetch_one "$f" "https://www.gstatic.com/firebasejs/10.12.5/$f"
done

fetch_one "pdf.min.js" "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
fetch_one "pdf.worker.min.js" "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
fetch_one "lame.min.js" \
  "https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js" \
  "https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js"

if [[ "${#PENDING_LIST[@]}" -gt 0 && "$PRINT_HASHES" -eq 0 ]]; then
  echo "::warning::Vendor SDK SHA-256 pins in $SHA_FILE are pending first clean online fetch. Pin these verified hashes:" >&2
  for line in "${PENDING_LIST[@]}"; do
    echo "  $line" >&2
  done
fi
