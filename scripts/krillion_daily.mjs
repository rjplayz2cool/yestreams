// Plans Ye Krillion's daily sets ahead of time in krillion/daily.json. Days already in the file are never changed.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../krillion'), K = createRequire(import.meta.url)(path.join(dir, 'core.js'));
const game = K.load(JSON.parse(fs.readFileSync(path.join(dir, 'songs.json'), 'utf8'))), file = path.join(dir, 'daily.json'), DAY = 864e5, START = Date.parse('2026-11-20'), AHEAD = 60, REST = 60;
const days = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, end = Date.now() + AHEAD * DAY; let added = 0;
for (let t = START; t <= end; t += DAY) {
  const key = new Date(t).toISOString().slice(0, 10); if (days[key]) continue;
  const used = new Map(); for (let b = REST; b > 0; b--) for (const s of days[new Date(t - b * DAY).toISOString().slice(0, 10)] || []) used.set(s, -b);
  const r = K.rng('krillion-' + key); const first = K.dayTypes(r); let set = []; for (const i of [0, 1, 2, 3, 4, 5, 6]) { set = game.pick(r, [first[i], ...first.slice(7)], used, true); if (set.length === 7) break; }
  if (set.length < 7) set = game.pick(r, first.slice(6), used); days[key] = set; added++;
}
if (added) fs.writeFileSync(file, '{\n' + Object.keys(days).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(days[k])).join(',\n') + '\n}\n');
console.log(added, 'days added,', Object.keys(days).length, 'planned,', game.total(), 'questions to pick from');
