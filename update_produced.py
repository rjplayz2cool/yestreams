#!/usr/bin/env python3
"""Refresh stream counts for the Produced tab (data/produced.js) from Kworb.

Runs from the stream-update workflow. It never raises: any failure leaves the
existing numbers in place. Runs at most once per ~20 hours unless FORCE=1.

How it works
 1. For each produced track, find its Spotify artist ids (public track page meta
    tags). Cached in data/produced-meta.json so each track is looked up once.
 2. For each artist, read Kworb's artist song table (same table update_kworb.py reads)
    and match rows by Spotify track id.
 3. Write streams/daily back into data/produced.js and bump the cache-buster in
    index.html so browsers load the new file.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from html import unescape
import json, os, re, sys, time

ROOT = Path(__file__).resolve().parent
PRODUCED = ROOT / "data" / "produced.js"
META = ROOT / "data" / "produced-meta.json"
INDEX = ROOT / "index.html"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/153 Safari/537.36"
MIN_HOURS = 20
LOOKUPS_PER_RUN = 400
DEAD_DAYS = 14
DELAY = 0.6
TIME_BUDGET = 40 * 60

ROW_RE = re.compile(
    r'<tr><td class="text"><div>(.*?)'
    r'<a href="https://open\.spotify\.com/track/([A-Za-z0-9]+)"[^>]*>(.*?)</a>'
    r'</div></td><td>([0-9,]+)</td><td>([0-9,]*)</td></tr>',
    re.I | re.S,
)
ARTIST_META_RE = re.compile(
    r'<meta[^>]+name="music:musician"[^>]+content="https://open\.spotify\.com/artist/([A-Za-z0-9]{22})"', re.I
)


def fetch(url, timeout=30):
    req = Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xhtml+xml"})
    with urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def load_produced():
    text = PRODUCED.read_text(encoding="utf-8")
    m = re.match(r"\s*window\.PRODUCED\s*=\s*(\[.*\])\s*;?\s*$", text, re.S)
    return json.loads(m.group(1))


def save_produced(rows):
    PRODUCED.write_text(
        "window.PRODUCED=" + json.dumps(rows, separators=(",", ":"), ensure_ascii=False) + ";\n", encoding="utf-8"
    )


def load_meta():
    try:
        d = json.loads(META.read_text(encoding="utf-8"))
    except Exception:
        d = {}
    d.setdefault("artists", {})
    d.setdefault("dead", {})
    d.setdefault("last", 0)
    return d


def parse_kworb(body):
    if "open.spotify.com" not in body:
        raise RuntimeError("Kworb verification/temporary block page")
    out = {}
    for m in ROW_RE.finditer(body):
        _, tid, _, streams, daily = m.groups()
        out[tid] = (int(streams.replace(",", "")), int(daily.replace(",", "")) if daily else 0)
    return out


def bump_cache_version(stamp):
    if not INDEX.exists():
        return
    s = INDEX.read_text(encoding="utf-8")
    n = re.sub(r"(data/produced\.js\?v='\+\(window\.__PV\|\|')\d+('\))", r"\g<1>%s\g<2>" % stamp, s)
    if n != s:
        INDEX.write_text(n, encoding="utf-8")


def main(now=None):
    now = now or time.time()
    meta = load_meta()
    if not os.environ.get("FORCE") and now - meta["last"] < MIN_HOURS * 3600:
        print("Produced stats: updated recently, skipping")
        return 0
    started = time.monotonic()
    rows = load_produced()

    # 1. artist ids per track (cached)
    todo = [r[3] for r in rows if r[3] not in meta["artists"]]
    looked = 0
    for tid in todo:
        if looked >= LOOKUPS_PER_RUN or time.monotonic() - started > TIME_BUDGET / 2:
            break
        looked += 1
        try:
            ids = list(dict.fromkeys(ARTIST_META_RE.findall(fetch("https://open.spotify.com/track/" + tid))))
            if ids:
                meta["artists"][tid] = ids
        except Exception as e:
            print("artist lookup failed", tid, e)
        time.sleep(DELAY / 2)
    print(f"Produced stats: {looked} artist lookups, {len(meta['artists'])}/{len(rows)} tracks mapped")

    # 2. kworb tables per artist
    wanted = {}
    for r in rows:
        for aid in meta["artists"].get(r[3], []):
            wanted.setdefault(aid, set()).add(r[3])
    found = {}
    pages = ok = dead = 0
    blocked = False
    for aid in sorted(wanted, key=lambda a: -len(wanted[a])):
        if time.monotonic() - started > TIME_BUDGET:
            print("Produced stats: time budget reached")
            break
        if all(t in found for t in wanted[aid]):
            continue
        last_dead = meta["dead"].get(aid, 0)
        if now - last_dead < DEAD_DAYS * 86400:
            continue
        pages += 1
        try:
            table = parse_kworb(fetch(f"https://kworb.net/spotify/artist/{aid}_songs.html"))
            ok += 1
            for t in wanted[aid]:
                if t in table:
                    found[t] = table[t]
        except HTTPError as e:
            if e.code == 404:
                meta["dead"][aid] = now
                dead += 1
            else:
                print("kworb http", e.code, aid)
        except RuntimeError as e:
            print("Produced stats: stopped -", e)
            blocked = True
            break
        except Exception as e:
            print("kworb error", aid, e)
        time.sleep(DELAY)
    print(f"Produced stats: {pages} Kworb pages ({ok} ok, {dead} not on Kworb), {len(found)} tracks matched")

    changed = 0
    if found:
        for r in rows:
            v = found.get(r[3])
            if v and (r[5], r[6]) != v:
                r[5], r[6] = v
                changed += 1
        if changed:
            save_produced(rows)
            bump_cache_version(str(int(now)))
    if not blocked:
        meta["last"] = now
    META.write_text(json.dumps(meta, separators=(",", ":")), encoding="utf-8")
    print(f"Produced stats: {changed} songs updated")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print("Produced stats update failed:", e, file=sys.stderr)
        sys.exit(0)
