// The rule that can never break: a school's screen only ever shows that school's data.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { loadUniversities } from '../../scripts/universities.mjs';
const root = path.resolve(import.meta.dirname, '../..'), saved = new Map;
globalThis.localStorage = { getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)), removeItem: k => saved.delete(k) };
const { loadMenu, loadEvents, loadPlaces } = await import('../../src/data/feed.js');
const answer = body => { globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => body }); };
const down = () => { globalThis.fetch = async () => { throw new Error('offline'); }; };

test('data that belongs to another school is refused', async () => {
  answer({ university: 'vanderbilt', events: [{ id: '1' }], halls: [{ name: 'Commons' }], places: [] });
  await assert.rejects(loadEvents('georgia')); await assert.rejects(loadMenu('georgia', '2027-01-10')); await assert.rejects(loadPlaces('georgia'));
  assert.equal([...saved.keys()].length, 0, 'nothing from the wrong school may be saved');
});
test('data with no school name is refused', async () => { answer({ events: [] }); await assert.rejects(loadEvents('georgia')); });
test('offline shows this school’s saved copy and never another school’s', async () => {
  answer({ university: 'mit', events: [{ id: 'a' }] }); await loadEvents('mit'); down();
  assert.equal((await loadEvents('mit')).offline, true); await assert.rejects(loadEvents('duke'));
});
test('a missing file means no data, not a fallback school', async () => { globalThis.fetch = async () => ({ ok: false, status: 404 }); assert.equal(await loadMenu('rice', '2027-01-10'), null); });
test('school ids can’t reach outside their own folder', async () => { answer({}); for (const id of ['../mit', 'mit/../duke', 'MIT', '']) await assert.rejects(loadEvents(id)); });
test('no screen, rule or shared connector names a school as a default', () => {
  const names = loadUniversities().filter(u => !['mit', 'rice', 'brown'].includes(u.id)).flatMap(u => [u.short, u.domain]).filter(n => n.length > 4), files = d => fs.readdirSync(path.join(root, d), { recursive: true }).filter(f => f.endsWith('.js')).map(f => path.join(d, f));
  for (const f of [...files('src/views'), ...files('src/core'), ...files('recommendations'), 'src/app.js', 'src/state.js', 'src/ui.js', 'src/data/feed.js']) { const code = fs.readFileSync(path.join(root, f), 'utf8').replace(/ashley-clay\/myeats/g, ''); for (const n of names) assert.ok(!code.includes(n), `${f} mentions ${n}`); }
});
