#!/usr/bin/env python3
"""Builds krillion/songs.json from the Ye Tracker archive and the Kworb snapshot.

Runs once a day from the tracker sync, so Krillion's answers follow the tracker.
Row: [title, lead, era, tab, heard, people, refs, leaked, released, other names, album, streams]
tab: 0 Unreleased, 1 Released, 2 Best Of, 3 Special, 4 Worst Of, 5 Grails/Wanted. heard: 1 yes, 2 partly, 3 no.
"""
import base64, gzip, html, json, re, sys, unicodedata
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'krillion' / 'songs.json'
TABS = {'Unreleased': 0, 'Released': 1, 'Best Of': 2, 'Special': 3, 'Worst Of': 4, 'Grails/Wanted': 5}
ALIAS = {'jaÿ-z': 'JAY-Z', 'jaÿz': 'JAY-Z', 'jay z': 'JAY-Z', 'travi$ scott': 'Travis Scott', 'the wrldfms tony williams': 'Tony Williams',
         'the-dream': 'The-Dream', 'yasiin bey': 'Mos Def', 'pusha-t': 'Pusha T', 'mike dean': 'Mike Dean', 'cyhi the prynce': 'CyHi',
         'ty$': 'Ty Dolla $ign', 'nicki minaj': 'Nicki Minaj', 'lil uzi': 'Lil Uzi Vert', 'chance the rapper': 'Chance the Rapper', 'andre 3000': 'André 3000'}
GROUP = {'KIDS SEE GHOSTS': ['Kid Cudi'], '¥$': ['Ty Dolla $ign'], 'The Throne': ['JAY-Z'], 'Child Rebel Soldier': ['Lupe Fiasco', 'Pharrell Williams'], 'Clipse': ['Pusha T', 'Malice']}
ALBUM = {'KIDS SEE GHOSTS': ['Kid Cudi'], 'Watch The Throne': ['JAY-Z'], 'VULTURES 1': ['Ty Dolla $ign'], 'VULTURES 2': ['Ty Dolla $ign']}
KEEP = ['Tyler, The Creator', 'Earth, Wind & Fire', 'Shayla G & DeAnna Deals', 'Jack White & JAŸ-Z']
SELF = re.compile(r'^(kanye west|ye|yeezy|kanye)$', re.I)


# performers the tracker leaves off
FIX = {'monster': ['JAY-Z'], 'soappalled': ['JAY-Z', 'Pusha T', 'CyHi', 'Swizz Beatz', 'RZA'], 'diamondsfromsierraleoneremix': ['JAY-Z'],
       'highlights': ['Young Thug', 'The-Dream', 'Kelly Price'], 'waves': ['Chris Brown', 'Kid Cudi'], 'fade': ['Post Malone', 'Ty Dolla $ign'],
       'realfriends': ['Ty Dolla $ign'], 'runaway': ['Pusha T'], 'mercy': ['Big Sean', 'Pusha T', '2 Chainz'], 'jail': ['JAY-Z'], 'yikes': []}


def tx(h):
    return html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?\s*>', '\n', str(h)))).strip()


def name(n):
    n = re.sub(r'\s+', ' ', re.sub(r'\([^)]*\)|\[[^\]]*\]', '', n)).strip(' .,&')
    return ALIAS.get(n.lower(), n)


def split(s):
    for i, k in enumerate(KEEP[:3]):
        s = s.replace(k, f'\0{i}')
    out = []
    for p in re.split(r',\s*|\s+&\s+|\s+and\s+', s):
        p = re.sub('\0(\\d)', lambda m: KEEP[int(m[1])], p)
        p = name(p)
        if p and not re.fullmatch(r'\?+', p) and p not in out:
            out.append(p)
    return out


def credits(rest):
    """The bracketed lines under a title: features, references and other names."""
    feat, ref, alt = [], [], []
    for p in re.findall(r'\(((?:[^()]|\([^()]*\))*)\)', rest):
        m = re.match(r'(feat|with|ref|prod|dir|cover|mixed|art)\b\.?\s*(.*)', p, re.S | re.I)
        if not m:
            alt += [a.strip() for a in re.split(r',\s*|\s/\s', p) if a.strip()]
        elif m[1].lower() in ('feat', 'with'):
            feat += split(m[2])
        elif m[1].lower() == 'ref':
            ref += split(m[2])
    return feat, ref, alt


def day(s):
    for f in ('%b %d, %Y', '%B %d, %Y', '%b %Y', '%Y'):
        try:
            return datetime.strptime(s.split('\n')[0].strip(), f)
        except ValueError:
            pass
    m = re.search(r'(19|20)\d\d', s)
    return datetime(int(m[0]), 1, 1) if m and len(s) < 24 else None


def key(s):
    s = unicodedata.normalize('NFKD', s.lower())
    s = re.sub(r'n[i1](\*+|gg)(a|er)', 'niga', ''.join(c for c in s if not unicodedata.combining(c)))
    return re.sub(r'[^a-z0-9]+', '', re.sub(r'\(.*?\)|\[.*?\]', ' ', s).replace('&', ' and '))


def main():
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    if '--force' not in sys.argv and OUT.exists() and f'"built":"{today}"' in OUT.read_text('utf-8')[:200]:
        print('Krillion songs were already built today')
        return
    tabs = json.loads(gzip.decompress(base64.b64decode((ROOT / 'data/ye-tracker-archive.txt').read_text().strip())))
    raw = (ROOT / 'data/current.js').read_text('utf-8')
    db, _ = json.JSONDecoder().raw_decode(raw[raw.index('{'):])
    streams = {}
    for s in db['songs']:
        streams[key(s['name'])] = max(streams.get(key(s['name']), 0), s.get('streams') or 0)
    rows, seen = [], set()
    for tab in tabs:
        if tab['name'] not in TABS:
            continue
        t = TABS[tab['name']]
        for r in tab['rows']:
            c = [tx(x[0]) for x in r['cells']]
            if len(c) < 7 or not c[0] or not c[1]:
                continue
            first, _, rest = c[1].partition('\n')
            title = re.sub(r'^[^\w"\'(\[$¥?+]+', '', first).strip()
            title = re.sub(r'\s*\[V[\d?][^\]]*\]', '', title).strip()
            era = re.sub(r'\s*\[V\d+\]', '', c[0].split('\n')[0]).strip()
            lead = ''
            m = re.match(r'(.+?)\s+[-–]\s+(.+)', title)
            if m:
                lead, title = m[1].strip(), m[2].strip()
            feat, ref, alt = credits(rest)
            who = [w for l in ([lead] if lead in GROUP else split(lead) if lead else []) for w in GROUP.get(l, [l])]
            for f in feat:
                who += GROUP.get(f, [f])
            am = re.search(r"(?:Track|track) \d+ (?:from|on|off of|off) .{2,60}?(?:'s?|s')?\s(?:\d{4}\s)?(?:album|EP|mixtape|LP) ([^.(]+?)(?:\.|,| \(|$)", c[2])
            album = am[1].strip() if t == 1 and am else ''
            who += ALBUM.get(album, [])
            if t == 1 and (not lead or SELF.match(lead)):
                who += FIX.get(key(title), [])
            if key(title) == 'pt2':
                alt.append('Father Stretch My Hands Pt. 2')
            rows.append([title, lead, era, t, 1 if t == 1 else 1 if c[6] in ('OG File', 'Full', 'Tagged', 'Stem Bounce') else 3 if c[6] in ('Confirmed', 'Rumored', 'Conflicting Sources', '') else 2,
                         who, ref, '', 0, alt, album, 0, c[2]])
            row = rows[-1]
            if t == 1:
                d = day(c[4])
                row[8] = d.year if d else 0
                row[11] = streams.get(key(title), 0)
            else:
                d = day(c[5]) if c[5] else None
                row[7] = d.strftime('%Y-%m') if d and re.search(r'[A-Za-z]{3}', c[5]) else str(d.year) if d else ''
    # people named in the notes as singing or rapping on the song count too
    known = Counter(w for r in rows for w in set(r[5]) if not SELF.match(w))
    names = sorted((n for n, k in known.items() if k >= 4 and len(n) > 3), key=len, reverse=True)
    pat = re.compile('|'.join(rf'(?<!\w){re.escape(n)}(?!\w)' for n in names))
    voice = re.compile(r"[^.\n]*\b(?:vocals|verse|verses|ad-?libs|hook|chorus|outro|intro)\b[^.\n]*?\b(?:from|by|performed by|features?)\b([^.\n]*)", re.I)
    voice2 = re.compile(r"\b(?:Features|Has|With|Contains)\s+(?:uncredited |additional |background |backing )*(?:vocals|a verse|verses|a hook|ad-?libs)\s+(?:from|by)\s+([^.\n]+)", re.I)
    for r in rows:
        notes = r.pop()
        for m in voice2.finditer(notes):
            r[5] += [name(x) for x in pat.findall(m[1])]
        seenp = []
        for w in r[5]:
            if w not in seenp and not SELF.match(w):
                seenp.append(w)
        r[5] = seenp
        r[6] = [w for w in dict.fromkeys(r[6]) if not SELF.match(w)]
        r[9] = [a for a in dict.fromkeys(r[9]) if a and key(a) and key(a) != key(r[0])][:8]
    out = []
    for r in rows:
        k = json.dumps(r, ensure_ascii=False)
        if k not in seen:
            seen.add(k)
            out.append(r)
    people = [n for n, _ in Counter(w for r in out for w in r[5] + r[6]).most_common()]
    eras = [n for n, _ in Counter(r[2] for r in out).most_common()]
    pi, ei = {n: i for i, n in enumerate(people)}, {n: i for i, n in enumerate(eras)}
    for r in out:
        r[2], r[5], r[6] = ei[r[2]], [pi[w] for w in r[5]], [pi[w] for w in r[6]]
        while r and r[-1] in ('', 0, []):
            r.pop()
    hits = sorted(([s['name'], s['streams']] for s in db['songs'] if s.get('streams')), key=lambda x: -x[1])
    OUT.write_text(json.dumps({'built': today, 'eras': eras, 'people': people, 'c': hits, 's': out}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    print(len(out), 'rows', len(people), 'people', OUT.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
