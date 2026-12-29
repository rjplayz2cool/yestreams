/* Ye Krillion's question engine. The page and scripts/krillion_daily.mjs both use it, so a daily set is the same everywhere.
   A question is a short spec like "feat|Rihanna". Everything else is worked out from songs.json. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Krillion = make(); })(typeof self !== 'undefined' ? self : this, function () {
  const WORDS = { first: '1st', second: '2nd', third: '3rd', fourth: '4th', fifth: '5th', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', part: 'pt', thirty: '30', hundred: '100' };
  const base = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/n[i1]\*+(a|er)/g, 'niga').replace(/n[i1]gg(a|er)/g, 'niga').replace(/\$/g, 's').replace(/&/g, ' and ').replace(/['’`.]/g, '');
  const words = s => base(s).split(/[^a-z0-9]+/).filter(Boolean).map(w => WORDS[w] || w);
  const bare = s => s.replace(/\(.*?\)|\[.*?\]/g, ' ');
  const norm = s => words(bare(s)).join('');
  /* every way a title can fairly be typed */
  function keysOf(title, alts) {
    const ks = new Set();
    const add = s => { const w = words(s); if (!w.length) return; ks.add(w.join('')); if (/^(the|a|an)$/.test(w[0]) && w.length > 1) ks.add(w.slice(1).join(''));
      const cut = [...w]; while (cut.length > 1 && /^(pt|\d|i|ii|iii|remix|interlude|intro|outro|freestyle|demo|version|live|mix|edit|skit)$/.test(cut[cut.length - 1])) cut.pop(); if (cut.length < w.length && cut.join('').length > 3) ks.add(cut.join('')); };
    for (const t of [title, ...(alts || [])]) { add(bare(t)); if (/[([]/.test(t)) add(t.replace(/[()[\]]/g, ' ')); }
    ks.delete(''); return [...ks];
  }
  function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { let c = [i], best = i; for (let j = 1; j <= b.length; j++) { const v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); c.push(v); if (v < best) best = v; } if (best > max) return max + 1; p = c; } return p[b.length]; }
  const allow = n => n <= 4 ? 0 : n <= 8 ? 1 : n <= 14 ? 2 : 3;
  function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }
  function rng(seed) { let a = hash(seed); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const JUNK = /\?\?|^unknown|^beat \d|^chop \d|\b(documentary|interview|mixtape|trailer|hbo|vlog|podcast)\b|\[(film|show|short film|album|video|interview|doc|skit)|untitled|^track \d/i, BAD = /hitler|nazi|\bheil\b|\bjews?\b|gas chamber/i;
  const LISTS = { 2: 'Best Of', 3: 'Special', 4: 'Worst Of', 5: 'Grails / Wanted' }, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const TITLE_WORDS = ['love', 'heart', 'life', 'night', 'god', 'jesus', 'world', 'money', 'black', 'king', 'blood', 'dead', 'good', 'new', 'only', 'fire', 'home', 'dream', 'time', 'light', 'star', 'paris', 'power', 'up', 'down', 'my', 'you', 'the', 'in', 'on', 'we', 'me', 'all', 'no', 'not', 'back', 'baby', 'big', 'can', 'day', 'girl', 'go', 'hands', 'high', 'free', 'freestyle', 'remix', 'mama', 'man', 'never', 'real', 'say', 'see', 'white', 'wild', 'way', 'out', 'over', 'red', 'water', 'moon', 'street', 'young', 'last', 'cold', 'hard', 'mercy', 'problem', 'lord', 'feel'];

  /* a daily never asks two from the same family */
  const FAMILY = { leaky: 'leak', leakm: 'leak', list: 'list', listera: 'list', letter: 'letter', letterera: 'letter', feat: 'feat', featrel: 'feat', year: 'rel', rel: 'rel', alb: 'rel' };
  const MAIN = new Set(['The College Dropout', 'Late Registration', 'Graduation', '808s & Heartbreak', 'My Beautiful Dark Twisted Fantasy', 'Watch The Throne', 'Cruel Summer', 'Yeezus', 'The Life Of Pablo', 'ye', 'KIDS SEE GHOSTS', 'JESUS IS KING', 'Donda', 'DONDA 2', 'VULTURES 1', 'VULTURES 2', 'BULLY']);
  function load(d) {
    const g = (r, i, z) => r.length > i ? r[i] : z, by = new Map(), push = (m, k, s) => { let a = m.get(k); if (!a) m.set(k, a = []); a.push(s); };
    const songs = d.s.map(r => { const t = r[0], s = { t, lead: g(r, 1, ''), era: d.eras[g(r, 2, 0)], tab: g(r, 3, 0), q: g(r, 4, 1), who: g(r, 5, []).map(i => d.people[i]), ref: g(r, 6, []).map(i => d.people[i]), ly: String(g(r, 7, '')), yr: g(r, 8, 0), alb: g(r, 10, ''), st: g(r, 11, 0) };
      s.k = keysOf(t, g(r, 9, [])); s.id = norm(t) || s.k[0]; s.show = s.lead ? s.lead + ' - ' + t : t; s.w = words(bare(t)); return s; }).filter(s => s.k.length && s.id && !JUNK.test(s.t) && !BAD.test(s.t));
    const universe = new Set(); songs.forEach(s => s.k.forEach(k => universe.add(k))); d.c.forEach(c => keysOf(c[0]).forEach(k => universe.add(k)));
    /* rarer songs pay more. A song counts at its most common version. */
    const ranked = songs.filter(s => s.tab === 1 && s.st > 0).sort((a, b) => b.st - a.st), rank = new Map(); ranked.forEach((s, i) => { if (!rank.has(s.id)) rank.set(s.id, i / ranked.length); });
    const raw = s => s.tab === 1 ? (rank.has(s.id) ? Math.round(15 + rank.get(s.id) * 30) : 45) : s.tab === 5 ? 100 : s.q === 1 ? 60 : s.q === 2 ? 75 : 85, low = new Map();
    songs.forEach(s => { const p = raw(s); if (!low.has(s.id) || low.get(s.id) > p) low.set(s.id, p); });
    const m = {}; for (const k of ['era', 'alb', 'feat', 'featrel', 'lead', 'ref', 'leaky', 'leakm', 'letter', 'year', 'one', 'listera', 'letterera']) m[k] = new Map();
    const outIds = new Set(songs.filter(s => s.tab === 1).map(s => s.id));
    for (const s of songs) {
      push(m.era, s.era, s); if (s.alb) push(m.alb, s.alb, s);
      for (const w of s.who) { push(m.feat, w, s); if (s.tab === 1) push(m.featrel, w, s); }
      if (s.lead) push(m.lead, s.lead.replace(/JAŸ-Z/g, 'JAY-Z').replace(/Travi\$/g, 'Travis'), s);
      for (const w of s.ref) push(m.ref, w, s);
      if (s.tab !== 1 && s.ly) { push(m.leaky, s.ly.slice(0, 4), s); if (s.ly.length === 7) push(m.leakm, s.ly, s); }
      const f = (s.w.find((w, i) => !(i === 0 && s.w.length > 1 && /^(the|a|an)$/.test(w))) || '')[0]; if (/[a-z]/.test(f || '')) { push(m.letter, f.toUpperCase(), s); push(m.letterera, f.toUpperCase() + '~' + s.era, s); }
      /* "The Glory" is a fair answer for T as well */
      if (s.w.length > 1 && /^(the|a|an)$/.test(s.w[0])) push(m.letter, s.w[0][0].toUpperCase(), s);
      if (s.tab === 1 && s.yr) push(m.year, String(s.yr), s);
      if (s.w.length === 1 && !/\d/.test(s.t)) push(m.one, s.era, s);
      if (s.tab > 1) push(m.listera, s.tab + '~' + s.era, s);
    }
    const n = l => new Set(l.map(s => s.id)).size, get = (k, p) => m[k].get(p) || [], okEra = e => !BAD.test(e) && e !== 'Ongoing', many = (k, min, f) => [...m[k].entries()].filter(([p, l]) => (!f || f(p)) && n(l) >= min).map(([p]) => p);
    const inEra = e => { const ids = new Set(get('era', e).map(s => s.id)); return songs.filter(s => s.tab === 1 && (s.era === e || s.alb === e || ids.has(s.id))); };
    const T = {
      str: { p: () => ['100', '200', '300', '500', '750', '1000'], v: p => { const th = p * 1e6, l = d.c.filter(c => c[1] >= th), hi = Math.max(...l.map(c => c[1])); return l.map(c => ({ show: c[0], id: norm(c[0]), k: keysOf(c[0]), p: Math.round(15 + (1 - (c[1] - th) / Math.max(1, hi - th)) * 45) })); }, q: p => `Name a Ye song with over <em>${p === '1000' ? '1 billion' : p + ' million'}</em> Spotify streams.`, c: ['Released', 'Closer to the line pays more'] },
      rel: { p: () => many('era', 1, okEra).filter(e => n(inEra(e)) >= 9), v: inEra, q: p => `Name a <em>released</em> song Ye worked on from the “${p}” era.`, c: ['Released', 'Fewer streams pays more'] },
      alb: { p: () => many('alb', 7, a => a.length > 1 && !/^(K|MTS16)$|Vol$|Mr$/.test(a)), v: p => get('alb', p), q: p => `Name a song from the album <em>${p}</em>.`, c: ['On the album'] },
      feat: { p: () => many('feat', 9, w => w.length > 2), v: p => get('feat', p), q: p => `Name a song with <em>${p}</em> on it.`, c: ['Released or unreleased', 'Any version'] },
      featrel: { p: () => many('featrel', 5, w => w.length > 2), v: p => get('featrel', p), q: p => `Name a <em>released</em> song with <em>${p}</em> on it.`, c: ['Released', 'Ye worked on it'] },
      lead: { p: () => many('lead', 7, w => !/^(kanye west|ye)$/i.test(w)), v: p => get('lead', p), q: p => `Name a song <em>by ${p}</em> that Ye worked on.`, c: ['Released or unreleased'] },
      ref: { p: () => many('ref', 8), v: p => get('ref', p), q: p => `Name a song with a reference track by <em>${p}</em>.`, c: ['Per the Ye Tracker', 'Any version'] },
      leaky: { p: () => many('leaky', 25, y => +y >= 2008), v: p => get('leaky', p), q: p => `Name a song that leaked in <em>${p}</em>.`, c: ['Leaked', 'Snippets count too'] },
      leakm: { p: () => many('leakm', 12, y => +y.slice(0, 4) >= 2018), v: p => get('leakm', p), q: p => `Name a song that leaked in <em>${MONTHS[+p.slice(5) - 1]} ${p.slice(0, 4)}</em>.`, c: ['Leaked', 'Snippets count too'] },
      un: { p: () => many('era', 20, okEra).filter(e => n(get('era', e).filter(s => s.tab !== 1)) >= 20), v: p => get('era', p).filter(s => s.tab !== 1), q: p => `Name an <em>unreleased</em> song or version from the “${p}” era.`, c: ['Unreleased', 'Heard or not'] },
      list: { p: () => Object.keys(LISTS), v: p => songs.filter(s => s.tab === +p), q: p => `Name a song on the Ye Tracker’s <em>${LISTS[p]}</em> list.`, c: ['Any era'] },
      listera: { p: () => many('listera', 6, k => okEra(k.split('~')[1])), v: p => get('listera', p), q: p => { const [t, e] = p.split('~'); return `Name a <em>${LISTS[t]}</em> song from the “${e}” era.`; }, c: ['Per the Ye Tracker’s lists'] },
      letter: { p: () => many('letter', 50), v: p => get('letter', p), q: p => `Name a Ye song whose title starts with <em>${p}</em>.`, c: ['Released or unreleased', '“The” and “A” can be skipped'] },
      letterera: { p: () => many('letterera', 8, k => okEra(k.split('~')[1])), v: p => get('letterera', p), q: p => { const [l, e] = p.split('~'); return `Name a “${e}” era song that starts with <em>${l}</em>.`; }, c: ['Released or unreleased'] },
      word: { p: () => TITLE_WORDS.filter(w => n(T.word.v(w)) >= 14), v: p => songs.filter(s => s.w.includes(WORDS[p] || p)), q: p => `Name a Ye song with “<em>${p}</em>” in the title.`, c: ['Released or unreleased', 'Whole word'] },
      year: { p: () => many('year', 9), v: p => get('year', p), q: p => `Name a song Ye worked on that came out in <em>${p}</em>.`, c: ['Released'] },
      one: { p: () => many('one', 10, okEra), v: p => get('one', p), q: p => `Name a <em>one-word</em> song title from the “${p}” era.`, c: ['Released or unreleased'] },
      num: { p: () => ['x'], v: () => songs.filter(s => /\d/.test(bare(s.t)) || s.w.some(w => /^\d+(st|nd|rd|th)?$/.test(w))), q: () => 'Name a Ye song with a <em>number</em> in the title.', c: ['Digits or words', 'Released or unreleased'] }
    };
    const memo = {}, specs = t => memo[t] || (memo[t] = T[t].p().map(p => t + '|' + p));
    function question(spec) {
      const i = spec.indexOf('|'), t = T[spec.slice(0, i)], p = spec.slice(i + 1); if (!t) return null;
      const ent = new Map(), show = new Map();
      for (const s of t.v(p)) { const pts = s.p ?? low.get(s.id); for (const k of s.k) if (!ent.has(k) || ent.get(k).p < pts) ent.set(k, { s: { t: s.show, k: s.k }, p: pts }); if (!show.has(s.id) || show.get(s.id).p < pts) show.set(s.id, { s: { t: s.show, k: s.k }, p: pts }); }
      const list = [...show.values()]; if (!list.length) return null;
      return { spec, q: t.q(p), chips: t.c, ent, list, max: Math.max(...list.map(v => v.p)), n: list.length };
    }
    /* seven questions. "used" maps a spec to when it was last asked: anything recent is skipped, and if everything is recent the oldest comes back first */
    function pick(r, types, used, strict) {
      const out = [], have = new Set(), fam = new Set();
      for (const t of types) { if (out.length >= 7) break; if (strict && fam.has(FAMILY[t] || t)) continue; const all = specs(t).filter(s => !have.has(s) && (!strict || out.length || (t !== 'alb' || MAIN.has(s.slice(4))) && (t !== 'featrel' || n(get('featrel', s.slice(8))) >= 12))); if (!all.length) continue; if (strict && !all.some(s => !used.has(s))) continue; const fresh = all.filter(s => !used.has(s)), from = fresh.length ? fresh : [...all].sort((a, b) => used.get(a) - used.get(b)).slice(0, Math.max(1, all.length >> 2)); const s = from[Math.floor(r() * from.length)]; have.add(s); fam.add(FAMILY[t] || t); out.push(s); }
      return out;
    }
    return { songs, universe, types: Object.keys(T), specs, question, pick, total: () => Object.keys(T).reduce((a, t) => a + specs(t).length, 0) };
  }
  function clean(text) { return text.replace(/^\s*(kanye west|kanye|ye)\s*[-–:]\s*/i, '').replace(/\s+(ft|feat|featuring)\b.*$/i, ''); }
  function match(q, text) {
    const tries = [...new Set([norm(clean(text)), words(clean(text)).join(''), norm(clean(text).replace(/^.+?\s[-–]\s/, ''))])].filter(t => t.length > 1 || q.ent.has(t));
    for (const t of tries) { if (q.ent.has(t)) return { ...q.ent.get(t), exact: true }; const a = t.replace(/^(the|a|an)(?=.{3})/, ''); if (q.ent.has(a)) return { ...q.ent.get(a), exact: true }; }
    let best = null; for (const t of tries) { const m = allow(t.length); if (!m) continue; for (const [k, v] of q.ent) { if (/\d/.test(k + t) && k.replace(/\D/g, '') !== t.replace(/\D/g, '')) continue; const d = lev(t, k, m); if (d <= m && (!best || d < best.d || (d === best.d && v.p > best.v.p))) best = { d, v }; } }
    return best ? { ...best.v, exact: false } : null;
  }
  const known = (K, text) => [norm(clean(text)), norm(clean(text).replace(/^.+?\s[-–]\s/, ''))].some(t => K.universe.has(t));
  const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* a daily set opens with something approachable, then goes through different kinds of question. Kinds with few questions come up less. */
  function dayTypes(r) { return [...shuffle(['str', 'alb', 'rel', 'featrel', 'year', 'rel', 'featrel'], r), ...shuffle(['str', 'featrel', 'feat', 'feat', 'feat', 'lead', 'ref', 'leaky', 'leakm', 'leakm', 'un', 'listera', 'list', 'letter', 'letterera', 'letterera', 'letterera', 'word', 'word', 'one', 'one', 'num', 'alb', 'year'], r), 'letterera', 'feat', 'leakm', 'word', 'un', 'lead', 'ref', 'one', 'rel', 'listera']; }
  return { load, norm, match, known, rng, shuffle, dayTypes, keysOf };
});
