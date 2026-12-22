#!/usr/bin/env python3
"""Compact, player-friendly index of the Ye Tracker archive.

Reads data/ye-tracker-archive.txt and writes data/tracker-index.json: plain text fields only,
songs split into title / version / credits / alternate titles, and imgur.gg files kept as ids.
"""
from pathlib import Path
import base64, gzip, html, json, re, sys

ROOT = Path(__file__).resolve().parents[1]
SECTIONS = ["Unreleased", "Best Of", "Special", "Recent", "Stems", "Released", "Worst Of"]
COLS = {  # header names differ between tabs
    "len": ["Length", "Track Length", "Full Length"],
    "file": ["File Date"], "leak": ["Leak Date", "Release Date"],
    "avail": ["Quality Length", "Available Length", "Type"], "q": ["Quality"],
}
CREDIT = re.compile(r"^\((feat|prod|with|ref|cover|by|remix|perf|vocals|arr|co-prod|additional)\b", re.I)
LEAD = re.compile(r"^[^\w\s\[\(\"'“‘$¥?.#&¿¡+*<-]+\s*", re.U)


def text(h):
    h = re.sub(r"<br\s*/?>", "\n", h or "")
    return html.unescape(re.sub(r"<[^>]+>", "", h)).replace("\ufe0f", "").strip()


def style(css, prop):
    m = re.search(r"(?:^|;)\s*" + prop + r"\s*:\s*(#[0-9a-fA-F]{3,6})", css or "")
    return m.group(1).lower() if m else ""


def main():
    raw = (ROOT / "data/ye-tracker-archive.txt").read_text().strip()
    tabs = {t["name"]: t for t in json.loads(gzip.decompress(base64.b64decode(raw)))}
    eras, order, out = {}, [], []
    for si, name in enumerate(SECTIONS):
        tab = tabs.get(name)
        if not tab:
            continue
        heads = tab["headers"]
        ix = {k: next((heads.index(n) for n in names if n in heads), None) for k, names in COLS.items()}
        li = heads.index("Links")
        for r in tab["rows"]:
            c = r["cells"]
            era = text(c[0][0]).split("\n")[0].strip()
            lines = [x.strip() for x in text(c[1][0]).split("\n") if x.strip()]
            links = html.unescape(c[li][0]) if li < len(c) else ""
            if not lines or not era or "(" in era:  # era banner rows
                continue
            if era not in eras:
                eras[era] = len(order)
                order.append([era, style(c[0][1], "background-color"), style(c[0][1], "color")])
            title = lines[0]
            m = LEAD.match(title)
            mark = m.group(0).strip() if m else ""
            title = title[m.end():] if m else title
            v = re.search(r"\s*\[(V[\d?.]+[^\]]*)\]", title)
            ver = v.group(1) if v else ""
            if v:
                title = (title[:v.start()] + title[v.end():]).strip()
            credits, alts = [], []
            for x in lines[1:]:
                (credits if CREDIT.match(x) else alts).append(x)
            ids = list(dict.fromkeys(re.findall(r"imgur\.gg/f/([A-Za-z0-9]{5,12})", links)))
            other = [u for u in dict.fromkeys(re.findall(r'href="(https?://[^"]+)"', links)) if "imgur.gg/f/" not in u][:4]
            g = lambda k: text(c[ix[k]][0]) if ix[k] is not None and ix[k] < len(c) else ""
            alt = " ".join(alts)
            alt = alt[1:-1] if alt.startswith("(") and alt.endswith(")") else alt
            out.append([si, eras[era], title or "Untitled", ver, " ".join(credits), alt, text(c[2][0]).replace("\n", " "),
                        g("len"), g("file"), g("leak"), g("avail"), g("q"), ids, other, mark])
    # Notes are most of the weight, so they live in their own file and load after the list.
    # "Recent" mostly repeats rows from other tabs, so repeats are stored as a pointer.
    seen, rows, notes = {}, [], []
    for r in sorted(out, key=lambda r: r[0] == SECTIONS.index("Recent")):
        key = (r[1], r[2], r[3], tuple(r[12]))
        if r[0] == SECTIONS.index("Recent") and r[12] and key in seen:
            rows.append(seen[key])
            continue
        seen.setdefault(key, len(rows))
        notes.append(r[6])
        rows.append([r[0], r[1], r[2], r[3], r[4], r[5], *r[7:]])
        # keep notes aligned with rows
        while len(notes) < len(rows):
            notes.insert(-1, "")
    notes += [""] * (len(rows) - len(notes))
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data/tracker-index.json"
    dest.write_text(json.dumps({"sections": SECTIONS, "eras": order, "rows": rows}, ensure_ascii=False, separators=(",", ":")))
    dest.with_name("tracker-notes.json").write_text(json.dumps(notes, ensure_ascii=False, separators=(",", ":")))
    print(len(out), "rows", len(order), "eras", round(dest.stat().st_size / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
