// The scheduled job. It reads every verified source and writes plain JSON files into data/, which the website serves.
// If a source is down, the last good copy stays, with the time it was read. Nothing is ever filled in by guessing.
//   npm run collect                 every school
//   npm run collect -- mit duke     only these schools
import fs from 'node:fs';
import path from 'node:path';
import { loadUniversities, works } from '../scripts/universities.mjs';
import { addDays, dayKey } from '../src/core/dates.js';
import { readMenu, readEvents, readPlaces, todayOnly } from './school.js';

const root = path.resolve(import.meta.dirname, '../data'), HOUR = 36e5, only = process.argv.slice(2).filter(a => !a.startsWith('-')), skipPlaces = process.argv.includes('--no-places');
const load = f => { try { return JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')); } catch { return null; } };
const save = (f, d) => { const to = path.join(root, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to + '.tmp', JSON.stringify(d)); fs.renameSync(to + '.tmp', to); };
const age = d => d ? Date.now() - Date.parse(d.fetchedAt) : Infinity, newest = l => l.filter(Boolean).sort().at(-1) || null;
const log = [], say = (id, what, line) => { log.push([id, what, line]); console.log(`${id.padEnd(18)} ${what.padEnd(7)} ${line}`); };

async function menus(u) {
  const dir = path.join(root, u.id, 'menus'), today = dayKey(new Date(), u.timezone);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.slice(0, 10) < today) fs.rmSync(path.join(dir, f)); // past days aren't kept
  if (u.dining?.status !== 'verified') return { status: 'unavailable', lastSuccess: null, days: [] };
  let failed = 0, dishes = 0, lastError = '';
  for (let i = 0; i < (todayOnly(u) ? 1 : 7); i++) {
    const date = addDays(today, i), file = `${u.id}/menus/${date}.json`, old = load(file); if (age(old) < (i < 2 ? 3 : 20) * HOUR) continue;
    try { const m = await readMenu(u, date); save(file, m); dishes += m.halls.reduce((n, h) => n + Object.values(h.meals).flat().length, 0); }
    catch (e) { failed++; lastError = e.message; if (failed > 1) break; } // two failures: the source is down, so stop asking
  }
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => load(`${u.id}/menus/${f}`)).filter(Boolean) : [];
  say(u.id, 'menus', failed ? `FAILED ${lastError}` : `${files.filter(f => f.halls.length).length} of ${files.length} days have a menu, ${dishes} dishes read`);
  return { status: 'verified', lastSuccess: newest(files.map(f => f.fetchedAt)), days: files.filter(f => f.halls.length).map(f => f.date), ...(failed ? { problem: true } : {}) };
}
async function events(u) {
  if (u.events.status !== 'verified') return { lastSuccess: null }; const file = `${u.id}/events.json`; let problem = false;
  if (age(load(file)) > 2 * HOUR) try { const { read, ...d } = await readEvents(u); save(file, d); say(u.id, 'events', `${d.events.length} with food, from ${read} listed`); } catch (e) { problem = true; say(u.id, 'events', `FAILED ${e.message}`); }
  return { lastSuccess: load(file)?.fetchedAt || null, ...(problem ? { problem } : {}) };
}
/* Places barely change, so each school is asked about once a week, four schools to a request. What fails is tried again next time. */
async function places(list) {
  const old = skipPlaces ? [] : list.filter(u => age(load(`${u.id}/places.json`)) > 7 * 24 * HOUR), end = Date.now() + 8 * 6e4;
  for (let i = 0; i < old.length && Date.now() < end; i += 4) { const some = old.slice(i, i + 4); for (let n = 1; n < 4; n++) try { for (const d of await readPlaces(some)) { save(`${d.university}/places.json`, d); say(d.university, 'places', `${d.places.length} near campus`); } break; } catch (e) { if (n === 3) some.forEach(u => say(u.id, 'places', `FAILED ${e.message}`)); else await new Promise(r => setTimeout(r, n * 10000)); } }
}

/* A school that was removed takes its saved files with it. */
const keep = new Set(loadUniversities().filter(works).map(u => u.id));
if (fs.existsSync(root)) for (const d of fs.readdirSync(root, { withFileTypes: true })) if (d.isDirectory() && !keep.has(d.name)) fs.rmSync(path.join(root, d.name), { recursive: true });
const list = loadUniversities().filter(works).filter(u => !only.length || only.includes(u.id)), status = { builtAt: new Date().toISOString(), universities: Object.fromEntries(Object.entries(load('status.json')?.universities || {}).filter(([id]) => keep.has(id))) };
await Promise.all(list.map(async u => { const [m, e] = await Promise.all([menus(u), events(u)]); status.universities[u.id] = { dining: m, events: e }; }).concat(places(list)));
for (const u of list) status.universities[u.id].places = { count: load(`${u.id}/places.json`)?.places.length || 0 };
save('status.json', status);
const bad = log.filter(l => l[2].startsWith('FAILED')); console.log(`\nDone. ${list.length} schools, ${bad.length} sources failed.`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Menus and events\n\n| School | Source | Result |\n| --- | --- | --- |\n${log.sort().map(l => `| ${l[0]} | ${l[1]} | ${l[2].replace(/\|/g, '/').slice(0, 160)} |`).join('\n')}\n`);
process.exit(0);
