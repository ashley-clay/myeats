// Every school file is complete, honest about what works, and names connectors that exist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { loadUniversities, problems } from '../../scripts/universities.mjs';
import MENUS from '../../connectors/menus/index.js'; import EVENTS from '../../connectors/events/index.js';
const list = loadUniversities();

test('all 51 starting schools are here, plus any added since', () => { assert.ok(list.length >= 51); assert.equal(new Set(list.map(u => u.id)).size, list.length); assert.equal(new Set(list.map(u => u.domain)).size, list.length); });
for (const u of list) test(u.name, () => {
  assert.deepEqual(problems(u, u.id), []);
  if (u.dining.status === 'verified') assert.ok(MENUS[u.dining.connector], `no menu connector "${u.dining.connector}"`);
  for (const s of u.events.sources) assert.ok(EVENTS[s.connector], `no event connector "${s.connector}"`);
  for (const d of [u.dining.verifiedOn, ...u.events.sources.map(s => s.verifiedOn)]) if (d) assert.ok(Date.parse(d) <= Date.now() + 864e5, 'verified in the future');
});
test('no two schools share a menu or event address', () => {
  const seen = new Map; for (const u of list) for (const x of [u.dining.url, ...u.events.sources.map(s => s.url)].filter(Boolean)) { assert.ok(!seen.has(x), `${u.id} and ${seen.get(x)} both use ${x}`); seen.set(x, u.id); }
});
test('a source can’t be called verified without an address and a date', () => {
  const u = structuredClone(list.find(x => x.dining.status !== 'verified')); u.dining.status = 'verified'; assert.ok(problems(u).length);
  const v = structuredClone(list.find(x => x.events.status !== 'verified')); v.events.status = 'verified'; assert.ok(problems(v).length);
});
