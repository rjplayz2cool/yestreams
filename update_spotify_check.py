#!/usr/bin/env python3
"""Second-level stream check.

Kworb usually trails Spotify by about a day. After update_kworb.py writes data/current.js,
this script asks Spotify itself for the current play count of each song and keeps whichever
number is newer (higher). Play counts only ever go up, so the higher number is the fresher one.

Never breaks the site: any failure leaves the Kworb numbers exactly as they were.
Diagnostics go to data/spotify-check.json.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote
from datetime import datetime, timezone, timedelta
import json, re, base64, time, sys

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
CUR = DATA / "current.js"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
# Persisted-query hashes used by Spotify's web player for a track lookup. Several are tried
# because Spotify rotates them; the first that answers is reused for the rest of the run.
TRACK_HASHES = [
    "ae85b52abb74d20a4c331d4143d4772c95f34757bfa8c625474b912b9055b5c0",
    "26cd58ab86ebba80196c41c3d48a4324c619e9a9d7df26ecca22417e0c50c6a4",
]
MAX_SECONDS = 600
MARKS = [1e7, 5e7, 1e8, 5e8]


def next_m(n):
    if n < 1e9:
        for m in MARKS:
            if n < m:
                return m
        return 1e9
    return (n // 1e9 + 1) * 1e9


def get(url, headers=None, timeout=20):
    req = Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", **(headers or {})})
    with urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def find_playcount(obj):
    """Search any JSON structure for a playcount value."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k.lower() == "playcount" and str(v).isdigit():
                return int(v)
        for v in obj.values():
            r = find_playcount(v)
            if r is not None:
                return r
    elif isinstance(obj, list):
        for v in obj:
            r = find_playcount(v)
            if r is not None:
                return r
    return None


class Spotify:
    def __init__(self):
        self.token = None
        self.hash = None
        self.fail = {"api": 0, "page": 0}
        self.used = {"api": 0, "page": 0}
        self.errors = []

    def note(self, msg):
        if len(self.errors) < 25:
            self.errors.append(msg[:300])

    def get_token(self, tid):
        # The embed page ships an anonymous web-player token inside __NEXT_DATA__.
        html = get(f"https://open.spotify.com/embed/track/{tid}")
        m = re.search(r'"accessToken":"([^"]+)"', html)
        if not m:
            raise RuntimeError("no accessToken in embed page")
        self.token = m.group(1)

    def via_api(self, tid):
        if self.fail["api"] >= 6:
            return None
        try:
            if not self.token:
                self.get_token(tid)
            hashes = [self.hash] if self.hash else TRACK_HASHES
            for h in hashes:
                var = quote(json.dumps({"uri": f"spotify:track:{tid}"}, separators=(",", ":")))
                ext = quote(json.dumps({"persistedQuery": {"version": 1, "sha256Hash": h}}, separators=(",", ":")))
                url = f"https://api-partner.spotify.com/pathfinder/v1/query?operationName=getTrack&variables={var}&extensions={ext}"
                try:
                    body = json.loads(get(url, {"Authorization": "Bearer " + self.token, "App-Platform": "WebPlayer", "Accept": "application/json"}))
                except Exception as e:
                    self.note(f"api {h[:8]} {e}")
                    continue
                pc = find_playcount(body.get("data") or {})
                if pc is not None:
                    self.hash = h
                    self.used["api"] += 1
                    self.fail["api"] = 0
                    return pc
                self.note(f"api {h[:8]} no playcount: {json.dumps(body)[:160]}")
        except Exception as e:
            self.note(f"api token {e}")
        self.fail["api"] += 1
        return None

    def via_page(self, tid):
        if self.fail["page"] >= 6:
            return None
        try:
            html = get(f"https://open.spotify.com/track/{tid}")
            m = re.search(r'<script id="initialState" type="text/plain">([^<]+)</script>', html)
            if m:
                pc = find_playcount(json.loads(base64.b64decode(m.group(1)).decode("utf-8", "replace")))
                if pc is not None:
                    self.used["page"] += 1
                    self.fail["page"] = 0
                    return pc
            m = re.search(r'"playcount"\s*:\s*"?(\d+)', html)
            if m:
                self.used["page"] += 1
                self.fail["page"] = 0
                return int(m.group(1))
            self.note(f"page {tid} no playcount ({len(html)} bytes)")
        except Exception as e:
            self.note(f"page {tid} {e}")
        self.fail["page"] += 1
        return None

    def playcount(self, tid):
        pc = self.via_api(tid)
        if pc is None:
            pc = self.via_page(tid)
        return pc


def main():
    started = time.time()
    now = datetime.now(timezone.utc)
    report = {"checked": now.strftime("%Y-%m-%d %H:%M:%S UTC"), "ok": False}
    try:
        raw = CUR.read_text(encoding="utf-8")
        m = re.match(r"window\.KWORB_DB=(.*?);\nwindow\.KWORB_STATUS=(.*?);\n?$", raw, re.S)
        if not m:
            raise RuntimeError("current.js is not in the expected format")
        db, status = json.loads(m.group(1)), json.loads(m.group(2))
        songs = [s for s in db["songs"] if "/track/" in s.get("spotify", "")]

        # Songs closest to a milestone first, so the calendar is right even if time runs out.
        def eta(s):
            d = s.get("daily") or 0
            return (next_m(s["streams"]) - s["streams"]) / d if d > 0 else 1e9
        songs.sort(key=eta)

        sp = Spotify()
        bumped, checked, same = [], 0, 0
        for s in songs:
            if time.time() - started > MAX_SECONDS:
                break
            if sp.fail["api"] >= 6 and sp.fail["page"] >= 6:
                break
            tid = s["spotify"].rstrip("/").split("/")[-1]
            pc = sp.playcount(tid)
            if pc is None:
                continue
            checked += 1
            s["spotifyCount"] = pc
            # Only trust a higher number, and ignore anything absurd (a wrong track, say).
            if pc > s["streams"] and pc - s["streams"] <= max(5_000_000, (s.get("daily") or 0) * 10):
                bumped.append({"name": s["name"], "kworb": s["streams"], "spotify": pc})
                s["kworbStreams"] = s["streams"]
                s["streams"] = pc
                s["src"] = "spotify"
            else:
                same += 1
            time.sleep(0.15 if sp.hash else 0.6)

        report.update({"ok": checked > 0, "checked_songs": checked, "updated_from_spotify": len(bumped),
                       "kworb_already_current": same, "methods": sp.used, "errors": sp.errors,
                       "bumped": bumped[:200], "seconds": round(time.time() - started)})
        if bumped:
            # Spotify's count is as of today (US Eastern), one step past Kworb's date.
            db["spotifyChecked"] = (now - timedelta(hours=5)).strftime("%Y/%m/%d")
            status["message"] = status.get("message", "") + f" · {len(bumped)} songs confirmed newer on Spotify"
            CUR.write_text("window.KWORB_DB=" + json.dumps(db, separators=(",", ":"), ensure_ascii=False) +
                           ";\nwindow.KWORB_STATUS=" + json.dumps(status, separators=(",", ":"), ensure_ascii=False) + ";\n",
                           encoding="utf-8")
    except Exception as e:
        report["error"] = str(e)
    (DATA / "spotify-check.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k not in ("bumped",)})[:1500])
    return 0


if __name__ == "__main__":
    sys.exit(main())
