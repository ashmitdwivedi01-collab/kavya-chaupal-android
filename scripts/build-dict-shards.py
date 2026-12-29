#!/usr/bin/env python3
"""
Kavya Chaupal — Zero-Quota Trilingual Dictionary Shard Builder (₹0 Forever)
---------------------------------------------------------------------------
Builds lightweight letter-by-letter JSON shards (`dict_shards/<letter>.json`)
from open-license Wikimedia / Kaikki.org Wiktionary JSONL dumps (CC BY-SA):
  - Hindi Wiktionary (kaikki.org Hindi JSONL)
  - Sanskrit Wiktionary / Hindi-tagged Sanskrit entries
  - Urdu Wiktionary / Devanagari Urdu entries

Usage (one-time build, runs free on your PC or GitHub Actions):
  python3 scripts/build-dict-shards.py --hi hi-wikt.jsonl --sa sa-wikt.jsonl --ur ur-wikt.jsonl --out dict_shards

Upload the generated `dict_shards/*.json` files to Cloudflare R2 bucket
(`KC_MEDIA_BUCKET`) under prefix `dict/shards/` — the Worker route
`GET /dict/shard/<letter>` serves them globally with 30-day Edge cache,
ZERO API keys, ZERO LLM neuron burn, and ZERO daily quota limits!
"""
import argparse, json, os, re

DEVA_RE = re.compile(r"[\u0900-\u097F]")
SHARD_LETTER_RE = re.compile(r"^[\u0904-\u0939]$")
URDU_NUQTA_RE = re.compile(r"(?:[कखगजफ]\u093C|[\u0958\u0959\u095A\u095B\u095E])")
JUNK_GLOSS_RE = re.compile(r"(?:\balternative\s+spelling\s+of\b|\binflection\s+of\b|\bform\s+of\b|https?://)", re.I)
NUQTA_DECOMP_MAP = {
    "\u0958": "क\u093C", "\u0959": "ख\u093C", "\u095A": "ग\u093C", "\u095B": "ज\u093C",
    "\u095C": "ड\u093C", "\u095D": "ढ\u093C", "\u095E": "फ\u093C", "\u095F": "य\u093C",
}

def norm_nuq(s):
    out = str(s or "")
    for k, v in NUQTA_DECOMP_MAP.items():
        if k in out:
            out = out.replace(k, v)
    return out

def strip_nuqta(s):
    return norm_nuq(s).replace("\u093C", "").strip()

def clean_str(s):
    return re.sub(r"\s+", " ", norm_nuq(s)).strip()

def add_word(shards, word, meaning, origin, s_list, h_list, u_list, antonym=""):
    w = clean_str(word)
    m = clean_str(meaning)
    if not w or not m or len(w) > 40 or not DEVA_RE.search(w):
        return
    ch = w[0]
    if not SHARD_LETTER_RE.match(ch):
        return
    bucket = shards.setdefault(ch, {})
    cur = bucket.get(w)
    if not cur:
        bucket[w] = {
            "word": w,
            "m": m[:280],
            "l": origin,
            "s": [x for x in s_list if x and x != w][:8],
            "h": [x for x in h_list if x and x != w][:8],
            "u": [x for x in u_list if x and x != w][:8],
            "a": clean_str(antonym)[:60],
            "src": "मुक्त विक्शनरी महाकोश (CC BY-SA)"
        }
    else:
        for key, vals in (("s", s_list), ("h", h_list), ("u", u_list)):
            arr = cur.setdefault(key, [])
            for v in vals:
                if v and v != w and v not in arr and len(arr) < 8:
                    arr.append(v)
        if not cur.get("a") and antonym:
            cur["a"] = clean_str(antonym)[:60]
    # [v205 NUQTA-STRIPPED SHARD ALIAS]: Index under stripped key (without clobbering distinct base word) for 0ms lookup!
    stripped = strip_nuqta(w)
    if stripped and stripped != w and stripped not in bucket:
        bucket[stripped] = bucket[w]

def parse_kaikki_jsonl(path, default_origin, shards, allow_english_gloss=False):
    if not path or not os.path.exists(path):
        return 0
    count = 0
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
            except Exception:
                continue
            word = clean_str(obj.get("word", ""))
            if not word or not DEVA_RE.search(word):
                continue
            senses = obj.get("senses") or []
            glosses = []
            syns, ants = [], []
            for sn in senses:
                for g in (sn.get("glosses") or []):
                    gc = clean_str(g)
                    if gc and len(gc) >= 2 and (allow_english_gloss or DEVA_RE.search(gc)) and not JUNK_GLOSS_RE.search(gc) and gc not in glosses and len(glosses) < 3:
                        glosses.append(gc)
                for sy in (sn.get("synonyms") or []):
                    sw = clean_str(sy.get("word") if isinstance(sy, dict) else sy)
                    if sw and DEVA_RE.search(sw) and sw not in syns:
                        syns.append(sw)
                for an in (sn.get("antonyms") or []):
                    aw = clean_str(an.get("word") if isinstance(an, dict) else an)
                    if aw and DEVA_RE.search(aw) and aw not in ants:
                        ants.append(aw)
            if not glosses:
                continue
            u_syns = [x for x in syns if URDU_NUQTA_RE.search(x)]
            s_syns = [x for x in syns if x not in u_syns][:6] if default_origin == "सं" else []
            h_syns = [] if default_origin == "सं" else [x for x in syns if x not in u_syns]
            add_word(shards, word, "; ".join(glosses), default_origin, s_syns, h_syns, u_syns, " / ".join(ants[:2]))
            count += 1
    return count

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--hi", default="", help="Hindi Wiktionary / Kaikki JSONL path")
    ap.add_argument("--sa", default="", help="Sanskrit Wiktionary / Kaikki JSONL path")
    ap.add_argument("--ur", default="", help="Urdu Wiktionary / Kaikki JSONL path")
    ap.add_argument("--out", default="dict_shards", help="Output shard directory")
    ap.add_argument("--allow-english-gloss", action="store_true", default=False, help="Allow non-Devanagari/English glosses")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    shards = {}
    c_hi = parse_kaikki_jsonl(args.hi, "हिं", shards, args.allow_english_gloss)
    c_sa = parse_kaikki_jsonl(args.sa, "सं", shards, args.allow_english_gloss)
    c_ur = parse_kaikki_jsonl(args.ur, "उ", shards, args.allow_english_gloss)
    total = 0
    for ch, bucket in sorted(shards.items()):
        out_p = os.path.join(args.out, f"{ch}.json")
        with open(out_p, "w", encoding="utf-8") as f:
            json.dump(bucket, f, ensure_ascii=False, separators=(",", ":"))
        total += len(bucket)
    print(f"Built {len(shards)} shards | {total} unique entries (hi={c_hi}, sa={c_sa}, ur={c_ur}) -> {args.out}/")

if __name__ == "__main__":
    main()
