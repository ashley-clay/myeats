// Starts a folder for a new school:
//   npm run new-school -- "Howard University" howard.edu Washington DC 38.9227,-77.0194 America/New_York
import fs from 'node:fs'; import path from 'node:path';
import { problems } from './universities.mjs';
const [name, domain, city, state, spot, timezone] = process.argv.slice(2), [lat, lon] = (spot || '').split(',').map(Number);
if (!timezone) { console.error('Usage: npm run new-school -- "Full name" domain.edu City ST latitude,longitude Time/Zone\nExample: npm run new-school -- "Howard University" howard.edu Washington DC 38.9227,-77.0194 America/New_York'); process.exit(1); }
const short = name.replace(/^The /, '').replace(/^University of /, '').replace(/ (University|College).*$/, '').slice(0, 14).trim(), id = short.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), dir = path.resolve(import.meta.dirname, '../universities', id);
const u = { $schema: '../schema.json', id, name, short, domain, aliases: [], city, state, location: { lat, lon }, timezone, colors: { felt: '#1f3a5f', letters: '#ffffff' }, dining: { status: 'unavailable', page: `https://www.${domain}`, note: 'No open menu source found yet. You can help add one.' }, events: { status: 'unavailable', sources: [], note: 'No open event calendar found yet. You can help add one.' }, places: { connector: 'openstreetmap', radius: 1500 } };
const bad = problems(u, id); if (bad.length) { console.error('That needs a fix first:\n  ' + bad.join('\n  ')); process.exit(1); }
if (fs.existsSync(dir)) { console.error(`universities/${id} is already there.`); process.exit(1); }
fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(u, null, 2) + '\n');
console.log(`Made universities/${id}/config.json\nNext: set the pennant colors, add a menu or event source (docs/ADD_A_UNIVERSITY.md), then run: npm run check-school -- ${id}`);
