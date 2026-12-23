// Reads one school's sources for real and shows what came back. Run this before marking a source "verified".
//   npm run check-school -- mit
//   npm run check-school -- mit 2027-01-20     a day when the dining halls are open
import { loadUniversities } from '../scripts/universities.mjs';
import { dayKey } from '../src/core/dates.js';
import { readMenu, readEvents } from './school.js';

const [id, day] = process.argv.slice(2), u = loadUniversities().find(x => x.id === id);
if (!u) { console.error(`Which school? Use a folder name from universities/, like: npm run check-school -- mit`); process.exit(1); }
let ok = true; const bad = m => { ok = false; console.log('  PROBLEM: ' + m); };
console.log(`${u.name}\n\nMenus (${u.dining?.status || 'left out'})`);
if (!u.dining?.connector) console.log(`  ${u.dining?.note || 'This school’s menu site asks apps to stay out.'}`);
else try {
  const m = await readMenu(u, day || dayKey(new Date(), u.timezone)); if (!m.halls.length) bad(`no menu came back for ${m.date}. If the halls are closed, try a day when they're open.`);
  for (const h of m.halls) { console.log(`  ${h.name}: ${Object.entries(h.meals).map(([k, l]) => `${k} ${l.length} dishes`).join(', ')}`); for (const i of Object.values(h.meals)[0].slice(0, 3)) console.log(`    ${i.name}${i.cal != null ? `, ${i.cal} calories` : ''}${i.allergens ? `, has ${i.allergens.join(', ')}` : ''}`); }
} catch (e) { bad(e.message); }
console.log(`\nEvents (${u.events.status})`);
if (!u.events.sources.length) console.log(`  ${u.events.note}`);
else try {
  const e = await readEvents(u); console.log(`  ${e.read} events listed, ${e.events.length} name food`); if (!e.read) bad('no events came back');
  for (const x of e.events.slice(0, 8)) console.log(`    ${new Date(x.start).toLocaleString('en-US', { timeZone: u.timezone, dateStyle: 'medium', timeStyle: 'short' })}  [${x.free}]  ${x.title}\n      "${x.food}"`);
} catch (e) { bad(e.message); }
console.log(ok ? '\nLooks good. Compare a few lines with the school’s own page before you open a pull request.' : '\nNot ready yet. See the problems above.'); process.exit(ok ? 0 : 1);
