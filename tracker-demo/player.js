(() => {
'use strict';
const VER = new URL(document.currentScript.src).searchParams.get('v') || '1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const time = s => { if (!isFinite(s) || s < 0) s = 0; s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;
const IC = {
  play: '<svg viewBox="0 0 24 24" class="f"><path d="M7 4.500v15l12-7.500z"/></svg>', pause: '<svg viewBox="0 0 24 24" class="f"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  add: '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>', down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  grab: '<svg viewBox="0 0 24 24"><path d="M6 9h12M6 15h12"/></svg>', eq: '<span class="eq"><i></i><i></i><i></i></span>',
  vol: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 010 6"/></svg>', mute: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4"/></svg>' };

/* ---------- data ---------- */
let ERAS = [], SECS = [], ROWS = [], NOTES = null, notesP = null;
const byId = new Map(), family = new Map();
const famKey = r => r.t.toLowerCase().replace(/\s*\((demo|remix|alt[^)]*)\)$/, '').trim();
async function load() {
  const d = await fetch('../data/tracker-index.json?v=' + VER).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  SECS = d.sections; ERAS = d.eras.map(([name, bg, fg]) => ({ name, bg: bg || '#222', fg: fg || '#fff', slug: slug(name) }));
  d.rows.forEach((x, i) => {
    if (typeof x === 'number') { ROWS.push({ ...ROWS[x], s: SECS.indexOf('Recent'), i, n: x }); return; }
    const [s, e, t, v, c, a, len, file, leak, av, q, ids, o, m] = x;
    const pic = ids.length && q === 'Not Available' && /^(Confirmed|Rumored|Conflicting Sources)$/.test(av);
    ROWS.push({ s, e, t, v, c, a, len, file, leak, av, q, ids: pic ? [] : ids, o: pic ? [...ids.map(x => 'https://imgur.gg/f/' + x), ...o] : o, pic, m, i, n: i });
  });
  for (const r of ROWS) {
    r.ids.forEach((id, f) => { if (!byId.has(id)) byId.set(id, { r, f }); });
    if (r.ids.length && r.s === 0 && !/^[?\s-]+$/.test(r.t)) { const k = famKey(r); (family.get(k) || family.set(k, []).get(k)).push(r); }
  }
}
const loadNotes = () => notesP ||= fetch('../data/tracker-notes.json?v=' + VER).then(r => r.json()).then(n => NOTES = n).catch(() => { notesP = null; });
const slug = e => e === '¥$' ? 'ys' : e.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const when = r => { const t = Date.parse(r.leak || r.file); return isNaN(t) ? null : t; };
const secs = r => { const p = String(r.len).split(':').map(Number); return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); };

/* ---------- covers (same source the live tracker uses), kept in the browser cache ---------- */
const coverP = new Map(), API = 'https://iyzaypskmhaqnsolkqtd.supabase.co/rest/v1/rpc/era_cover?p_slug=';
function cover(e) {
  if (!coverP.has(e)) coverP.set(e, (async () => {
    const url = API + encodeURIComponent(ERAS[e].slug);
    try {
      const box = 'caches' in window ? await caches.open('yt-era-covers-1') : null, hit = box && await box.match(url);
      if (hit) return URL.createObjectURL(await hit.blob());
      const d = await fetch(url, { headers: { apikey: 'sb_publishable_5dc5q98mpxbyk5R4wsoggQ_XhdUThgD' } }).then(r => r.ok ? r.json() : null);
      if (typeof d !== 'string' || !d.startsWith('data:image/')) return null;
      const b = await fetch(d).then(r => r.blob());
      if (box) box.put(url, new Response(b, { headers: { 'content-type': b.type } })).catch(() => {});
      return URL.createObjectURL(b);
    } catch { coverP.delete(e); return null; }
  })());
  return coverP.get(e);
}
function fill(el, e) { el.dataset.e = e; el.style.setProperty('--c', ERAS[e].bg); cover(e).then(u => { if (el.dataset.e == e) el.innerHTML = u ? `<img src="${u}" alt="">` : ''; }); }
const lazy = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { lazy.unobserve(x.target); fill(x.target, +x.target.dataset.e); } }), { rootMargin: '200px' });

/* ---------- era colors ---------- */
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), css = c => `rgb(${c.join(',')})`, sat = c => Math.max(...c) - Math.min(...c);
function wear(e) {
  const bg = rgb(ERAS[e].bg), fg = rgb(ERAS[e].fg), W = [255, 255, 255], K = [0, 0, 0];
  const ink = con(bg, fg) >= 3 ? fg : con(bg, W) > con(bg, K) ? W : K;
  let acc = sat(bg) > sat(fg) + 40 && lum(bg) > .06 ? bg : sat(fg) > 40 ? fg : lum(bg) > lum(fg) ? bg : fg;
  for (let i = 0; i < 12 && lum(acc) < .24; i++) acc = mix(acc, W, .14);
  const page = mix(mix(bg, K, .5), K, lum(bg) > .3 ? .82 : .62), st = document.documentElement.style;
  st.setProperty('--band', css(bg)); st.setProperty('--ink', css(ink)); st.setProperty('--acc', css(acc)); st.setProperty('--bg', css(page));
  st.setProperty('--on', con(acc, K) > con(acc, W) ? '#000' : '#fff'); $('meta[name=theme-color]').content = css(page); drawWave();
}

/* ---------- list ---------- */
let era = 0, sec = 0, query = '', limit = 150, groups = [], openG = new Set();
const mark = m => m ? `<span aria-hidden="true">${esc(m)} </span>` : '';
const clean = c => String(c || '').replace(/^\(|\)$/g, '').replace(/\)\s*\(/g, ', ');
function pick() {
  const only = $('#only').checked, qs = query.toLowerCase().split(/\s+/).filter(Boolean), seen = new Set(); let rows;
  if (qs.length) rows = ROWS.filter(r => { if (only && !r.ids.length) return false; if (r.n !== r.i) return false; const h = (r.h ||= `${r.t} ${r.v} ${r.c} ${r.a} ${ERAS[r.e].name}`.toLowerCase()); return qs.every(w => h.includes(w)); });
  else rows = ROWS.filter(r => r.s === sec && (sec === SECS.indexOf('Recent') || r.e === era) && (!only || r.ids.length));
  const s = $('#sort').value;
  if (qs.length && s === 't') { const f = query.toLowerCase(); const sc = r => { const t = r.t.toLowerCase(); return t === f ? 0 : t.startsWith(f) ? 1 : t.includes(f) ? 2 : 3; }; rows = rows.map((r, i) => [sc(r), i, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); }
  if (s === 'new' || s === 'old') rows = rows.slice().sort((a, b) => { const x = when(a), y = when(b); return x == null ? (y == null ? 0 : 1) : y == null ? -1 : s === 'new' ? y - x : x - y; });
  if (s === 'long') rows = rows.slice().sort((a, b) => secs(b) - secs(a));
  if (s === 'az') rows = rows.slice().sort((a, b) => a.t.localeCompare(b.t));
  groups = [];
  if (s !== 't' && s !== 'az' || (!qs.length && sec === SECS.indexOf('Recent'))) groups = rows.map(r => ({ k: 'r' + r.i, rows: [r] }));
  else { const m = new Map(); for (const r of rows) { const k = /^[?\s-]+$/.test(r.t) ? 'r' + r.i : `${r.s}|${r.e}|${famKey(r)}`; let g = m.get(k); if (!g) { g = { k, rows: [] }; m.set(k, g); groups.push(g); } g.rows.push(r); } }
}
function rowHTML(r, g, kid) {
  const on = cur && r.ids.includes(cur), many = g && g.rows.length > 1, lead = many && !kid;
  const sub = [query || sec === SECS.indexOf('Recent') ? ERAS[r.e].name : '', clean(r.c)].filter(Boolean).join(', ');
  const ex = !r.ids.length && r.o.length ? `<span class="exlinks">${r.o.slice(0, 2).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow">${r.pic && u.includes('imgur.gg') ? 'See the proof' : esc(host(u))}</a>`).join('')}</span>` : '';
  return `<div class="row${on ? ' on' : ''}${r.ids.length ? '' : ' no'}" data-r="${r.i}">
    ${r.ids.length ? `<button class="go" type="button" data-play aria-label="Play ${esc(r.t)} ${esc(r.v)}">${on ? IC.eq : IC.play}</button>` : '<span class="go"></span>'}
    <div><div class="tt">${mark(r.m)}${esc(r.t)}${r.v && !lead ? `<span class="v">${esc(r.v)}</span>` : ''}${lead ? `<button class="more" type="button" data-more aria-expanded="${openG.has(g.k)}">${g.rows.length} versions${IC.down}</button>` : ''}</div>${sub ? `<div class="cr">${esc(sub)}</div>` : ''}${ex}</div>
    <div class="ql">${lead ? '' : esc(r.ids.length ? r.q.replace('Not Available', '') : r.av)}</div><div class="ln">${lead ? '' : esc(r.len)}</div>
    ${r.ids.length ? `<button class="add" type="button" data-add aria-label="Add ${esc(r.t)} to queue">${IC.add}</button>` : '<span></span>'}</div>`;
}
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return 'link'; } };
const groupHTML = g => { const lead = g.rows.find(r => r.ids.length) || g.rows[0], on = cur && g.rows.length > 1 && g.rows.some(r => r.ids.includes(cur)); return `<div class="grp${on ? ' on' : ''}" data-g="${esc(g.k)}">${rowHTML(lead, g)}${g.rows.length > 1 && openG.has(g.k) ? `<div class="kids">${g.rows.map(r => rowHTML(r, g, true)).join('')}</div>` : ''}</div>`; };
function render(keep) {
  if (!keep) { limit = 150; openG.clear(); } pick();
  const L = $('#list'), n = groups.reduce((a, g) => a + g.rows.length, 0), rec = !query && sec === SECS.indexOf('Recent');
  $('#app').classList.toggle('searching', !!query);
  $('#eraName').textContent = query ? `“${query}”` : rec ? 'Recently added' : ERAS[era].name;
  const files = ROWS.reduce((a, r) => a + (r.e === era && r.s === sec ? r.ids.length : 0), 0);
  $('#eraInfo').textContent = query ? (n ? `${plural(n, 'result')} across every era` : '') : rec ? `${plural(n, 'song')} from every era, newest first` : `${plural(groups.length, 'song')}, ${plural(files, 'playable file')}`;
  $$('#rail button').forEach((b, i) => b.setAttribute('aria-current', !query && !rec && i === era)); $$('#secs button').forEach(b => b.setAttribute('aria-pressed', !query && +b.dataset.s === sec));
  L.innerHTML = groups.length ? groups.slice(0, limit).map(groupHTML).join('') + (groups.length > limit ? `<button class="showmore" type="button" id="moreRows">Show more songs</button>` : '')
    : `<div class="empty"><b>${query ? 'No songs match that search' : 'Nothing here for this era'}</b>${query ? 'Try fewer words, or a producer’s name.' : $('#only').checked ? 'Turn off “Only playable” to see songs without a file, or pick another section.' : 'Pick another section or era.'}</div>`;
}
const moreIO = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) grow(); }, { rootMargin: '900px' });
function grow() { const b = $('#moreRows'); if (!b) return; moreIO.unobserve(b); const from = limit; limit += 200; b.insertAdjacentHTML('beforebegin', groups.slice(from, limit).map(groupHTML).join('')); if (limit >= groups.length) b.remove(); else moreIO.observe(b); }
function draw(keep) { render(keep); const b = $('#moreRows'); if (b) moreIO.observe(b); }
function setEra(e, scroll = true) { era = e; query = ''; $('#q').value = ''; if (sec === SECS.indexOf('Recent')) sec = 0; if (!ROWS.some(r => r.s === sec && r.e === e)) sec = 0; wear(e); const c = $('#eraPlay'); c.innerHTML = '<span class="ph"></span>'; fill(c, e); draw(); if (scroll) window.scrollTo({ top: 0 }); const b = $$('#rail button')[e]; if (b) { const R = $('#rail'); R.scrollTo({ left: b.offsetLeft - R.clientWidth / 2 + 36, top: b.offsetTop - R.offsetTop - R.clientHeight / 2, behavior: 'smooth' }); } }
function refreshRows() { $$('#list .grp').forEach(el => { const g = groups.find(x => x.k === el.dataset.g); if (!g) return; const has = g.rows.some(r => r.ids.includes(cur)); if (has || el.querySelector('.on') || el.classList.contains('on')) el.outerHTML = groupHTML(g); }); }

/* ---------- playback ---------- */
let A = new Audio(), B = new Audio(), cur = null, queue = [], at = -1, shuf = false, rep = 0, tok = 0, fails = 0, busy = false, cmp = null, order = null;
const vol = store.get('ytVol', { v: .85, m: false }); [A, B].forEach(a => { a.preload = 'auto'; a.volume = vol.v; a.muted = vol.m; });
const linkP = new Map();
function link(id) {
  if (!linkP.has(id)) { const p = fetch('https://imgur.gg/api/file/' + encodeURIComponent(id)).then(r => r.ok ? r.json() : null).then(j => j && j.cdnUrl ? j : null).catch(() => null); linkP.set(id, p); p.then(v => v || linkP.delete(id)); }
  return linkP.get(id);
}
const canPlay = f => /^(audio|video)\//.test(f.type || '') || /\.(mp3|m4a|aac|wav|flac|ogg|opus|mp4|aiff?|aifc)$/i.test(f.name || '');
const isAiff = f => /aif/i.test(f.type || '') || /\.(aiff?|aifc)$/i.test(f.name || '');
/* Browsers other than Safari can't play AIFF, but it's plain audio samples in a different wrapper:
   re-wrap it as WAV here. The last few are kept so going back is instant. */
const wavs = new Map(), nativeAiff = !!A.canPlayType('audio/aiff');
async function source(id, f, onPct) {
  if (!isAiff(f) || nativeAiff) return f.cdnUrl;
  if (!wavs.has(id)) {
    const p = (async () => {
      const res = await fetch(f.cdnUrl); if (!res.ok) throw new Error('fetch'); const tot = +res.headers.get('content-length') || f.size || 0, rd = res.body.getReader(), parts = []; let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (tot) wavPct.get(id)?.(got / tot); }
      const buf = new Uint8Array(got); let o = 0; for (const x of parts) { buf.set(x, o); o += x.length; } return URL.createObjectURL(aiffToWav(buf.buffer));
    })();
    wavs.set(id, p); p.catch(() => wavs.delete(id)); if (wavs.size > 4) { const k = [...wavs.keys()].find(x => x !== cur && x !== id); const old = wavs.get(k); wavs.delete(k); old?.then(u => URL.revokeObjectURL(u), () => {}); }
  }
  if (onPct) wavPct.set(id, onPct); return wavs.get(id);
}
const wavPct = new Map();
function aiffToWav(ab) {
  const d = new DataView(ab), tag = o => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3)); if (tag(0) !== 'FORM') throw new Error('not aiff');
  let ch, bits, rate, comp = 'NONE', from = 0, len = 0;
  for (let o = 12; o + 8 <= ab.byteLength;) { const k = tag(o), n = d.getUint32(o + 4), b = o + 8; if (k === 'COMM') { ch = d.getUint16(b); bits = d.getUint16(b + 6); rate = Math.round(d.getUint32(b + 10) * 2 ** ((d.getUint16(b + 8) & 0x7fff) - 16383 - 31)); if (tag(8) === 'AIFC') comp = tag(b + 18); } else if (k === 'SSND') { from = b + 8 + d.getUint32(b); len = Math.min(n - 8, ab.byteLength - from); } o = b + n + (n & 1); }
  const by = Math.ceil(bits / 8), fl = /^fl(32|64)$/i.test(comp); if (!from || !ch || !(fl || ['NONE', 'twos', 'sowt'].includes(comp))) throw new Error('unsupported aiff');
  len -= len % (by * ch); const u = new Uint8Array(ab, from, len);
  if (comp !== 'sowt') { if (by === 2) for (let i = 0; i < len; i += 2) { const t = u[i]; u[i] = u[i + 1]; u[i + 1] = t; } else if (by === 3) for (let i = 0; i < len; i += 3) { const t = u[i]; u[i] = u[i + 2]; u[i + 2] = t; } else if (by === 1) for (let i = 0; i < len; i++) u[i] ^= 128; else for (let i = 0; i < len; i += by) u.subarray(i, i + by).reverse(); }
  const h = new DataView(new ArrayBuffer(44)), S = (o, t) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  S(0, 'RIFF'); h.setUint32(4, 36 + len, true); S(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, fl ? 3 : 1, true); h.setUint16(22, ch, true); h.setUint32(24, rate, true); h.setUint32(28, rate * ch * by, true); h.setUint16(32, ch * by, true); h.setUint16(34, by * 8, true); S(36, 'data'); h.setUint32(40, len, true);
  return new Blob([h, u], { type: 'audio/wav' });
}
const track = id => byId.get(id);
async function play(id, pos = 0, auto = true) {
  const my = ++tok; cur = id; busy = auto; peaks = null; endCompare(true); A.pause(); ui(); refreshRows(); save();
  const f = await link(id); if (my !== tok) return;
  if (!f || !canPlay(f)) return bad(f ? 'can’t play in a browser' : 'didn’t load from imgur.gg', auto);
  let src; try { src = await source(id, f, p => { if (cur === id && busy) $('#barS').textContent = `Loading a lossless file, ${Math.round(p * 100)}%`; }); } catch { return my === tok && bad('didn’t load from imgur.gg', auto); } if (my !== tok) return; if (isAiff(f)) sub();
  A.dataset.id = id; A.src = src; if (pos) A.currentTime = pos;
  if (auto) try { await A.play(); } catch (e) { if (my !== tok || e.name === 'AbortError') return; busy = false; ui(); if (e.name !== 'NotAllowedError') return bad('didn’t load from imgur.gg', auto); }
  if (my !== tok) return; busy = false; ui(); meta(); wave(id, f, my);
}
function bad(why, auto) { busy = false; const t = track(cur)?.r.t || 'That file'; fails++; if (auto && fails < 4 && at < queue.length - 1) { toast(`${t} ${why}. Skipped.`); step(1); } else { toast(`${t} ${why}.`); ui(); } }
function start(ids, i) { queue = ids.slice(); at = i; order = null; if (shuf) mixUp(); fails = 0; play(queue[at]); paintNP(); }
function mixUp() { order = queue.slice(); const rest = queue.filter((_, i) => i !== at); for (let i = rest.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [rest[i], rest[j]] = [rest[j], rest[i]]; } queue = [queue[at], ...rest].filter(Boolean); at = 0; }
function step(d, user) {
  if (!queue.length) return; if (user) fails = 0; if (d < 0 && A.currentTime > 4) { A.currentTime = 0; return; }
  let n = at + d; if (n >= queue.length) { if (rep !== 1) { ui(); if (user) toast('That’s the end of the queue.'); return; } n = 0; } if (n < 0) n = 0;
  at = n; play(queue[at]); if (tab === 'queue') paintNP();
}
function toggle() { if (!cur) { const l = listIds(); if (l.length) start(l, 0); return; } if (busy) return; if (A.dataset.id !== cur) return void play(cur, resume); A.paused ? A.play().catch(() => {}) : A.pause(); }
const listIds = () => [...new Set(groups.flatMap(g => g.rows).filter(r => r.ids.length).map(r => r.ids[0]))];
function add(id) { if (!cur) { start([id], 0); return; } queue.splice(at + 1 + added, 0, id); added++; if (order) order.push(id); toast(`${track(id).r.t} plays ${added === 1 ? 'next' : 'after ' + plural(added - 1, 'song')}.`); save(); if (tab === 'queue') paintNP(); }
let added = 0, lastAt = -1;
function wire(a) {
  a.addEventListener('timeupdate', () => a === A && tick()); a.addEventListener('durationchange', () => a === A && tick());
  a.addEventListener('play', () => a === A && ui()); a.addEventListener('pause', () => a === A && ui());
  a.addEventListener('playing', () => { if (a === A) { fails = 0; busy = false; ui(); } }); a.addEventListener('waiting', () => { if (a === A) { busy = true; ui(); } });
  a.addEventListener('ended', () => { if (a !== A || a.dataset.id !== cur) return; if (rep === 2) { a.currentTime = 0; a.play(); } else step(1); });
  a.addEventListener('error', () => { if (a === A && a.src && a.dataset.id === cur && !busy) bad('stopped loading from imgur.gg', true); });
}
wire(A); wire(B);
addEventListener('click', () => { for (const a of [A, B]) if (!a.src) { a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; a.play().catch(() => {}); } }, { capture: true, once: true });
let ready = null, saveT = 0, resume = 0;
function tick() {
  const d = A.duration || secs(track(cur)?.r || {}), t = A.currentTime, p = d ? t / d : 0;
  if (!dragging) { $$('.seek').forEach(s => { s.value = p * 1000; s.style.setProperty('--p', p * 100 + '%'); s.setAttribute('aria-valuetext', `${time(t)} of ${time(d)}`); }); $$('.tCur').forEach(x => x.textContent = time(t)); }
  $$('.tDur').forEach(x => x.textContent = time(d)); drawWave(p);
  const nx = queue[at + 1]; if (d && d - t < 30 && nx && ready !== nx) { ready = nx; link(nx).then(f => { if (!f || !canPlay(f)) return; if (isAiff(f) && !nativeAiff) source(nx, f).catch(() => {}); else if (!cmp) { B.dataset.id = ''; B.src = f.cdnUrl; B.load(); } }); }
  if (Date.now() - saveT > 4000) { saveT = Date.now(); save(); }
}
function save() { if (cur) store.set('ytPlayer', { queue: queue.slice(Math.max(0, at - 50), at + 300), at: Math.min(at, 50), cur, t: A.currentTime || 0 }); }

/* ---------- compare: two versions, one playhead ---------- */
async function compare(id) {
  const a = cur, my = tok; if (!a || a === id) return; toast('Loading the other version…'); const f = await link(id); if (my !== tok) return;
  if (!f || !canPlay(f)) return toast('That version can’t play in a browser.');
  let src; try { src = await source(id, f); } catch { return toast('That version didn’t load from imgur.gg.'); } if (my !== tok) return;
  B.dataset.id = id; B.src = src; B.load(); cmp = [a, id]; toast('Ready. Switch between them any time.'); paintNP(); $('#npBody').scrollTop = 0;
}
function swap(id) {
  if (!cmp || id === cur) return; const t = A.currentTime, was = !A.paused, old = A; [A, B] = [B, A]; cur = id; if (queue[at] !== undefined) queue[at] = id;
  const go = () => { A.currentTime = Math.min(t, (A.duration || t + 1) - .2); }; A.readyState ? go() : A.addEventListener('loadedmetadata', go, { once: true });
  A.volume = vol.v; A.muted = vol.m; if (was) A.play().then(() => old.pause()).catch(() => { old.pause(); ui(); }); else old.pause();
  peaks = null; ui(); meta(); refreshRows(); paintAB(); link(id).then(f => f && cur === id && wave(id, f, tok));
}
function endCompare(quiet) { if (!cmp) return; cmp = null; B.pause(); B.removeAttribute('src'); B.load(); ready = null; if (!quiet) paintNP(); }

/* ---------- real waveform, decoded small ---------- */
let peaks = null; const pk = new Map();
async function wave(id, f, my) {
  if (pk.has(id)) { peaks = pk.get(id); return drawWave(); } drawWave();
  if (!f.size || f.size > 14e6 || isAiff(f) || navigator.connection?.saveData || !window.OfflineAudioContext) return;
  await new Promise(r => setTimeout(r, 1800)); if (cur !== id) return;
  try {
    const buf = await fetch(f.cdnUrl).then(r => r.arrayBuffer()); if (cur !== id) return;
    const au = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(buf), d = au.getChannelData(0), n = 220, w = d.length / n, out = new Float32Array(n); let mx = 0;
    for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = i * w | 0, e = (i + 1) * w | 0; j < e; j += 3) { s += d[j] * d[j]; c++; } out[i] = Math.sqrt(s / (c || 1)); mx = Math.max(mx, out[i]); }
    for (let i = 0; i < n; i++) out[i] = mx ? (out[i] / mx) ** .8 : 0; pk.set(id, out); if (cur === id) { peaks = out; drawWave(); }
  } catch {}
}
let lastP = 0;
function drawWave(p = lastP) {
  lastP = p; const c = $('#wv'); if ($('#np').hidden || !c.clientWidth) return; const r = devicePixelRatio || 1, W = c.clientWidth * r, H = c.clientHeight * r; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'), acc = getComputedStyle(document.documentElement).getPropertyValue('--acc'); g.clearRect(0, 0, W, H);
  if (!peaks) { g.fillStyle = '#ffffff3d'; g.fillRect(0, H / 2 - 2 * r, W, 4 * r); g.fillStyle = acc; g.fillRect(0, H / 2 - 2 * r, W * p, 4 * r); g.beginPath(); g.arc(Math.max(7 * r, Math.min(W - 7 * r, W * p)), H / 2, 7 * r, 0, 7); g.fill(); return; }
  const gap = 2 * r, bw = 3 * r, n = Math.floor(W / (bw + gap)); for (let i = 0; i < n; i++) { const h = Math.max(2 * r, peaks[Math.floor(i / n * peaks.length)] * H); g.fillStyle = i / n < p ? acc : '#ffffff47'; g.fillRect(i * (bw + gap), (H - h) / 2, bw, h); }
}

/* ---------- ui ---------- */
let tab = 'song', dragging = false, shown = null;
function ui() {
  const t = track(cur), on = !A.paused && !busy; $('#bar').hidden = !t; if (!t) return; document.body.classList.toggle('paused', !on);
  $$('.bPlay').forEach(b => { const s = busy ? 'b' : on ? 'p' : 's'; if (b.dataset.s !== s) { b.dataset.s = s; b.innerHTML = busy ? '<span class="spin"></span>' : on ? IC.pause : IC.play; b.setAttribute('aria-label', busy ? 'Loading' : on ? 'Pause' : 'Play'); } });
  if (shown !== cur) { shown = cur; if (at !== lastAt) { added = Math.max(0, added - 1); lastAt = at; } $('#barT').textContent = t.r.t + (t.r.v ? ` ${t.r.v}` : ''); sub(); fill($('#barCv'), t.r.e); document.title = `${t.r.t} | Ye Tracker`; tick(); if (!cmp) paintNP(); }
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
}
const sub = () => { const t = track(cur); $('#barS').textContent = clean(t.r.c) || ERAS[t.r.e].name; };
async function meta() {
  if (!('mediaSession' in navigator) || !cur) return; const { r } = track(cur), id = cur, u = await cover(r.e); if (id !== cur) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: r.t + (r.v ? ` [${r.v}]` : ''), artist: clean(r.c) || 'Ye', album: ERAS[r.e].name, artwork: u ? [{ src: u, sizes: '400x400', type: 'image/jpeg' }] : [] });
}
if ('mediaSession' in navigator) for (const [k, f] of [['play', toggle], ['pause', toggle], ['nexttrack', () => step(1, 1)], ['previoustrack', () => step(-1, 1)], ['seekto', e => A.currentTime = e.seekTime]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}
function openNP(t) { if (t) tab = t; $('#np').hidden = false; $('#app').classList.add('open'); if (matchMedia('(max-width:860px)').matches) document.body.style.overflow = 'hidden'; paintNP(); drawWave(); }
function closeNP() { $('#np').hidden = true; $('#app').classList.remove('open'); document.body.style.overflow = ''; }
const vers = () => { const t = track(cur); return t ? (family.get(famKey(t.r)) || [t.r]) : []; };
function paintNP() {
  if ($('#np').hidden) return; const t = track(cur), P = $('#npBody'); $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  if (!t) { P.innerHTML = '<div class="empty"><b>Nothing playing</b>Pick a song and it shows up here.</div>'; return; } const { r, f } = t;
  $('[data-tab=vers]').textContent = vers().length > 1 ? `Versions (${vers().length})` : 'Versions';
  if (tab === 'song') {
    const fact = [['Also known as', r.a], ['Era', ERAS[r.e].name], ['File', r.av], ['Quality', r.q], ['Made', r.file], ['Leaked', r.leak]].filter(x => x[1]);
    P.innerHTML = `<span class="cv art"></span><h2>${esc(r.t)}${r.v ? `<span class="v">${esc(r.v)}</span>` : ''}</h2>${r.c ? `<p class="sub">${esc(clean(r.c))}</p>` : ''}
      ${r.ids.length > 1 ? `<div class="acts">${r.ids.map((id, i) => `<button class="pill${i === f ? ' on' : ''}" type="button" data-file="${id}">File ${i + 1}</button>`).join('')}</div>` : ''}
      <p class="note" id="note"></p><dl class="facts">${fact.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      <div class="acts">${vers().length > 1 ? '<button class="pill" type="button" data-go="vers">Compare versions</button>' : ''}<button class="pill" type="button" data-dl>Download</button><button class="pill" type="button" data-share>Copy link</button></div>`;
    fill(P.querySelector('.art'), r.e); loadNotes().then(() => { const n = $('#note'); if (n && track(cur)?.r === r) { n.textContent = NOTES?.[r.n] || ''; n.hidden = !n.textContent; } });
  } else if (tab === 'vers') {
    const v = vers(); P.innerHTML = `<div id="ab"></div>${v.length > 1 ? `<h3>${esc(r.t)}</h3><p class="hint">Pick “Compare” on another version to switch between the two at the same moment in the song.</p>` + v.map(x => { const id = x.ids[0], on = x.ids.includes(cur); return `<div class="li${on ? ' on' : ''}"><button class="mid" type="button" data-ver="${id}"><span class="tt">${esc(x.v || 'Main')}${x.e !== r.e ? `, ${esc(ERAS[x.e].name)}` : ''}</span><span class="cr">${esc([x.len, x.av, clean(x.c)].filter(Boolean).join(', '))}</span></button>${on ? '' : `<button class="pill" type="button" data-cmp="${id}">Compare</button>`}</div>`; }).join('') : '<div class="empty"><b>Only one version has a file</b>Songs with several files let you compare them here.</div>'}`; paintAB();
  } else {
    const up = queue.slice(at + 1, at + 81), li = (id, i, now) => { const x = track(id); if (!x) return ''; return `<div class="li${now ? ' on' : ''}" ${now ? '' : `data-qi="${i}"`}><span class="cv" data-e="${x.r.e}" style="--c:${ERAS[x.r.e].bg}"></span><button class="mid" type="button" ${now ? '' : `data-jump="${i}"`}><span class="tt">${esc(x.r.t)}${x.r.v ? `<span class="v">${esc(x.r.v)}</span>` : ''}</span><span class="cr">${esc(clean(x.r.c) || ERAS[x.r.e].name)}</span></button>${now ? '' : `<button class="add rmv" type="button" data-rm="${i}" aria-label="Remove ${esc(x.r.t)}">${IC.x}</button><span class="grab" aria-hidden="true">${IC.grab}</span>`}</div>`; };
    P.innerHTML = `<h3>Playing</h3>${li(cur, at, true)}<h3>Up next</h3>${up.length ? up.map((id, k) => li(id, at + 1 + k)).join('') + (queue.length - at - 1 > 80 ? `<p class="hint">And ${plural(queue.length - at - 81, 'more song')}.</p>` : '') : '<p class="hint">Nothing queued. Press + on any song to add it.</p>'}`; P.querySelectorAll('.cv[data-e]').forEach(c => lazy.observe(c));
  }
}
function paintAB() {
  const el = $('#ab'); if (!el) return; if (!cmp) { el.innerHTML = ''; return; }
  const b = id => { const { r } = track(id); return `<button type="button" data-ab="${id}" aria-pressed="${id === cur}">${esc(r.v || 'Main')}<small>${esc(ERAS[r.e].name)}, ${esc(r.len || r.av)}</small></button>`; };
  if (el.firstChild) { el.querySelector('.two').classList.toggle('b', cur === cmp[1]); el.querySelectorAll('[data-ab]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ab === cur)); $$('#npBody .li').forEach(l => l.classList.toggle('on', l.querySelector('[data-ver]')?.dataset.ver === cur)); return; }
  el.innerHTML = `<div class="ab"><div class="two${cur === cmp[1] ? ' b' : ''}">${b(cmp[0])}${b(cmp[1])}</div><div class="ft"><span>Tap to switch, or press C</span><button type="button" data-abx>Stop comparing</button></div></div>`;
}
let tT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); }
async function download(btn) {
  const id = cur, { r } = track(id), lab = 'Download'; btn.disabled = true;
  try { const f = await link(id); if (!f) throw 0; const res = await fetch(f.cdnUrl); if (!res.ok) throw 0; const tot = +res.headers.get('content-length') || f.size, rd = res.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (tot) btn.textContent = `Downloading ${Math.min(100, Math.round(got / tot * 100))}%`; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(parts, { type: f.type })); a.download = `${r.t}${r.v ? ` [${r.v}]` : ''}`.replace(/[\\/:*?"<>|]+/g, '') + (f.name.match(/\.\w{2,5}$/)?.[0] || '.mp3'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); toast('Downloaded.');
  } catch { toast('The download didn’t start. Try again in a moment.'); } btn.disabled = false; btn.textContent = lab;
}

/* ---------- events ---------- */
$('#rail').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setEra(+b.dataset.i); });
$('#secs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sec = +b.dataset.s; query = ''; $('#q').value = ''; draw(); });
$('#only').onchange = () => draw(); $('#sort').onchange = () => draw();
let qT; $('#q').oninput = e => { clearTimeout(qT); qT = setTimeout(() => { query = e.target.value.trim(); draw(); }, 140); };
$('#playAll').onclick = () => { const l = listIds(); l.length ? start(l, 0) : toast('No playable songs here.'); }; $('#eraPlay').onclick = $('#playAll').onclick;
$('#shufAll').onclick = () => { const l = listIds(); if (!l.length) return toast('No playable songs here.'); shuf = true; flags(); start(l, Math.random() * l.length | 0); };
$('#list').addEventListener('click', e => {
  if (e.target.closest('a')) return; if (e.target.closest('#moreRows')) return grow(); const row = e.target.closest('.row'); if (!row) return; const r = ROWS[+row.dataset.r];
  if (e.target.closest('[data-more]')) { const el = row.closest('.grp'), k = el.dataset.g; openG.has(k) ? openG.delete(k) : openG.add(k); el.outerHTML = groupHTML(groups.find(g => g.k === k)); return; }
  if (!r.ids.length) return; if (e.target.closest('[data-add]')) return add(r.ids[0]); if (r.ids.includes(cur)) return toggle(); const l = listIds(); start(l, l.indexOf(r.ids[0]));
});
$('#npBody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.file || d.ver) { const id = d.file || d.ver; if (id === cur) return toggle(); queue[at] = id; play(id); } else if (d.go) { tab = d.go; paintNP(); } else if (d.cmp) { compare(d.cmp); } else if (d.ab) swap(d.ab); else if ('abx' in d) endCompare();
  else if ('dl' in d) download(b); else if ('share' in d) { const u = location.href.split('#')[0] + '#' + cur; navigator.clipboard?.writeText(u).then(() => toast('Link copied.'), () => toast(u)); }
  else if (d.jump) { at = +d.jump; fails = 0; play(queue[at]); paintNP(); } else if (d.rm) { queue.splice(+d.rm, 1); save(); paintNP(); }
});
/* drag to reorder the queue */
$('#npBody').addEventListener('pointerdown', e => { const g = e.target.closest('.grab'); if (!g) return; e.preventDefault(); const li = g.closest('.li'), from = +li.dataset.qi; let to = from; li.classList.add('drag'); g.setPointerCapture(e.pointerId);
  const mv = v => { const o = document.elementFromPoint(v.clientX, v.clientY)?.closest('.li[data-qi]'); $$('.li.over').forEach(x => x.classList.remove('over')); if (o) { o.classList.add('over'); to = +o.dataset.qi; } }, up = () => { g.removeEventListener('pointermove', mv); if (to !== from) { const [x] = queue.splice(from, 1); queue.splice(to > from ? to - 1 : to, 0, x); save(); } paintNP(); };
  g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up, { once: true }); g.addEventListener('pointercancel', up, { once: true }); });
$$('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; paintNP(); });
$('#who').onclick = () => $('#np').hidden ? openNP('song') : closeNP(); $('#npClose').onclick = closeNP; $('#openQ').onclick = () => !$('#np').hidden && tab === 'queue' ? closeNP() : openNP('queue');
$$('.bPlay').forEach(b => b.onclick = toggle); $$('.bNext').forEach(b => b.onclick = () => step(1, 1)); $$('.bPrev').forEach(b => b.onclick = () => step(-1, 1));
function flags() { $$('.bShuf').forEach(b => b.setAttribute('aria-pressed', shuf)); $$('.bRep').forEach(b => { b.setAttribute('aria-pressed', !!rep); b.querySelector('i').textContent = rep === 2 ? '1' : ''; b.setAttribute('aria-label', ['Repeat', 'Repeating queue', 'Repeating this song'][rep]); }); }
$$('.bShuf').forEach(b => b.onclick = () => { shuf = !shuf; if (queue.length) { if (shuf) mixUp(); else if (order) { queue = order; order = null; at = Math.max(0, queue.indexOf(cur)); } } flags(); save(); paintNP(); });
$$('.bRep').forEach(b => b.onclick = () => { rep = (rep + 1) % 3; flags(); });
$$('.seek').forEach(s => { s.oninput = () => { dragging = true; const p = s.value / 1000; $$('.seek').forEach(x => { x.value = s.value; x.style.setProperty('--p', p * 100 + '%'); }); $$('.tCur').forEach(x => x.textContent = time(p * (A.duration || 0))); drawWave(p); }; s.onchange = () => { dragging = false; if (A.duration) A.currentTime = s.value / 1000 * A.duration; }; });
function setVol() { [A, B].forEach(a => { a.volume = vol.v; a.muted = vol.m; }); const v = vol.m ? 0 : vol.v * 100; $('#vol').value = v; $('#vol').style.setProperty('--p', v + '%'); $('#mute').innerHTML = v ? IC.vol : IC.mute; $('#mute').setAttribute('aria-label', vol.m ? 'Unmute' : 'Mute'); store.set('ytVol', vol); }
$('#vol').oninput = e => { vol.v = e.target.value / 100; vol.m = false; setVol(); }; $('#mute').onclick = () => { vol.m = !vol.m; if (!vol.m && !vol.v) vol.v = .5; setVol(); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const ty = e.target.closest?.('input:not([type=range]):not([type=checkbox]),select,textarea');
  if (e.key === 'Escape') { if (ty) e.target.blur(); else closeNP(); return; } if (ty) return;
  const k = e.key.toLowerCase(), rng = e.target.type === 'range'; if (k === '/') { e.preventDefault(); $('#q').focus(); } else if (k === ' ' && !e.target.closest('button,input')) { e.preventDefault(); toggle(); }
  else if (k === 'n') step(1, 1); else if (k === 'p') step(-1, 1); else if (k === 'c' && cmp) swap(cmp[cur === cmp[0] ? 1 : 0]); else if (!rng && k === 'arrowright' && cur) A.currentTime += 10; else if (!rng && k === 'arrowleft' && cur) A.currentTime -= 10;
});
addEventListener('resize', () => drawWave()); addEventListener('pagehide', save);
addEventListener('hashchange', fromHash);
function fromHash() { const id = location.hash.slice(1), t = track(id); if (!t) return false; if (t.r.s < SECS.length) sec = t.r.s; setEra(t.r.e); queue = listIds(); at = queue.indexOf(id); if (at < 0) { queue.unshift(id); at = 0; } play(id, 0, false); openNP('song'); return true; }

/* ---------- go ---------- */
load().then(() => {
  $('#rail').innerHTML = ERAS.map((e, i) => `<button type="button" data-i="${i}"><span class="cv" data-e="${i}" style="--c:${e.bg}"></span><span>${esc(e.name)}</span></button>`).join(''); $$('#rail .cv').forEach(c => lazy.observe(c));
  $('#secs').innerHTML = ['Unreleased', 'Recent', 'Best Of', 'Special', 'Stems', 'Released', 'Worst Of'].map(n => `<button type="button" data-s="${SECS.indexOf(n)}">${n}</button>`).join('');
  setVol(); flags(); if (fromHash()) return;
  const s = store.get('ytPlayer', null), e0 = Math.max(0, ERAS.findIndex(e => e.name === 'Graduation'));
  if (s && track(s.cur)) { queue = s.queue.filter(id => track(id)); at = Math.max(0, queue.indexOf(s.cur)); cur = s.cur; resume = s.t; setEra(track(cur).r.e, false); ui(); } else setEra(e0, false);
}).catch(() => { $('#eraName').textContent = 'Tracker didn’t load'; $('#eraInfo').textContent = 'Check your connection and reload the page.'; });
window.__yt = { get A() { return A; }, get queue() { return queue; }, get at() { return at; }, get cur() { return cur; }, compare, swap };
})();
