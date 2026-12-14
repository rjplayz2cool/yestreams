#!/usr/bin/env python3
"""Backfill stream history from archived Kworb pages (Internet Archive Wayback Machine).

Kworb only shows today's totals, and the site's own history starts in Sept 2026. The Wayback
Machine has kept copies of Kworb's Kanye pages for years, so each archived copy is a real,
dated data point. This script works through those copies a few hundred at a time (so each
update run stays short) and stores them in data/history-archive.json:

  {"done": [timestamps already read], "names": {id: name}, "series": {id: [[YYYYMMDD, streams], ...]}}

Runs are incremental and fail-soft: anything that goes wrong just leaves the file as it was.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote
from html import unescape
import json, re, time, sys

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "data" / "history-archive.json"
UA = "YEStreamsHistoryBackfill/1.0 (+https://yestreams.com)"
PAGES = [
    "kworb.net/spotify/artist/5K4W6rqBFWDnAN6FQUkS6x_songs.html",
    "kworb.net/spotify/artist/5K4W6rqBFWDnAN6FQUkS6x_albums.html",
    "kworb.net/spotify/artist/5K4W6rqBFWDnAN6FQUkS6x.html",
]
BUDGET = 540          # seconds per run
MIN_GAP_DAYS = 7      # keep about one archived copy per week per page

LINK = re.compile(r'open\.spotify\.com/(track|album)/([A-Za-z0-9]{22})[^>]*>(.*?)</a>', re.S)
NUM = re.compile(r'<td[^>]*>\s*([0-9][0-9,]{3,})\s*</td>')


def get(url, timeout=40):
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": UA}), timeout=timeout) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            err = e
            time.sleep(4 * (attempt + 1))
    raise err


def day_num(ts):
    y, m, d = int(ts[:4]), int(ts[4:6]), int(ts[6:8])
    return y * 10000 + m * 100 + d


def to_ordinal(ts8):
    from datetime import date
    return date(int(ts8[:4]), int(ts8[4:6]), int(ts8[6:8])).toordinal()


def snapshots(page):
    url = ("https://web.archive.org/cdx/search/cdx?url=" + quote(page) +
           "&output=json&fl=timestamp,statuscode&filter=statuscode:200&collapse=timestamp:8")
    rows = json.loads(get(url, 60) or "[]")[1:]
    picked, last = [], None
    for ts, _ in rows:
        o = to_ordinal(ts[:8])
        if last is None or o - last >= MIN_GAP_DAYS:
            picked.append(ts)
            last = o
    return picked


def parse(html):
    """Return {id: (name, streams)} from one archived Kworb page, whatever its layout year."""
    out = {}
    for row in re.split(r'<tr[ >]', html):
        m = LINK.search(row)
        if not m:
            continue
        n = NUM.search(row, m.end())
        if not n:
            continue
        v = int(n.group(1).replace(",", ""))
        if v < 1000:
            continue
        name = unescape(re.sub(r"<[^>]+>", "", m.group(3))).strip()
        out[m.group(2)] = (name, v)
    return out


def main():
    started = time.time()
    try:
        db = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    except Exception:
        db = {}
    db.setdefault("done", [])
    db.setdefault("names", {})
    db.setdefault("series", {})
    done = set(db["done"])
    added = read = 0
    try:
        todo = []
        for page in PAGES:
            try:
                for ts in snapshots(page):
                    if page + "@" + ts not in done:
                        todo.append((ts, page))
            except Exception as e:
                print("CDX failed for", page, e)
            time.sleep(1)
        todo.sort(reverse=True)  # newest first, so recent history fills in first
        for ts, page in todo:
            if time.time() - started > BUDGET:
                break
            try:
                html = get(f"https://web.archive.org/web/{ts}id_/https://{page}")
            except Exception as e:
                print("fetch failed", ts, page, e)
                time.sleep(3)
                continue
            rows = parse(html)
            read += 1
            done.add(page + "@" + ts)
            d = day_num(ts)
            for sid, (name, v) in rows.items():
                s = db["series"].setdefault(sid, [])
                if not any(p[0] == d for p in s):
                    s.append([d, v])
                    added += 1
                db["names"].setdefault(sid, name)
            time.sleep(1.2)
        for s in db["series"].values():
            s.sort()
            # Play counts never go down; drop any archived value that breaks that (bad parse).
            clean, hi = [], 0
            for p in s:
                if p[1] >= hi:
                    clean.append(p)
                    hi = p[1]
            s[:] = clean
        db["done"] = sorted(done)
        db["remaining"] = max(0, len(todo) - read)
        db["updated"] = time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime())
        OUT.write_text(json.dumps(db, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    except Exception as e:
        print("Archive backfill stopped:", e)
    print(f"Archive backfill: read {read} archived pages, added {added} points, "
          f"{len(db['series'])} songs/albums, {db.get('remaining', '?')} copies left")
    return 0


if __name__ == "__main__":
    sys.exit(main())
