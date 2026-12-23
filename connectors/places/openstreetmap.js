// Places to eat near campus, from OpenStreetMap through private.coffee's public Overpass server, about once a week per school.
// Data © OpenStreetMap contributors, Open Database License. The app shows that credit on the map.
import { plain } from '../shared.js';
import { miles } from '../../src/core/geo.js';
export const about = 'OpenStreetMap (Overpass)';
export const URL = 'https://overpass.private.coffee/api/interpreter';
const HALL = /\bdining (?:hall|commons|center|centre)\b|\bcommons dining\b|\brefectory\b/i;
const near = (radius, { lat, lon }) => `(around:${radius},${lat},${lon})`;
/* A few schools share one question, so the free server gets as few requests as possible. */
export const query = spots => `[out:json][timeout:90];(${spots.map(({ location, radius }) => `nwr${near(radius, location)}[amenity~"^(restaurant|cafe|fast_food|food_court|canteen|ice_cream)$"][name];nwr${near(radius, location)}[shop=bakery][name];`).join('')});out center tags;`;
export function parse(json) {
  const seen = new Set, out = [];
  for (const e of json.elements || []) {
    const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, name = plain(t.name); if (lat == null || !name || t['disused:amenity'] || t.opening_hours === 'closed') continue;
    const key = `${name}|${lat.toFixed(3)}|${lon.toFixed(3)}`; if (seen.has(key)) continue; seen.add(key);
    const site = t.website || t['contact:website'] || '';
    out.push({ id: `${e.type[0]}${e.id}`, name, type: t.amenity === 'canteen' || HALL.test(name) ? 'hall' : /food_truck|truck/.test(`${t.street_vendor === 'yes' ? 'truck' : ''}${t.amenity === 'fast_food' && /\btruck\b/i.test(name) ? 'truck' : ''}`) ? 'truck' : t.amenity === 'cafe' || t.shop === 'bakery' || t.amenity === 'ice_cream' ? 'cafe' : 'restaurant', lat: +lat.toFixed(6), lon: +lon.toFixed(6), hours: t.opening_hours || '', cuisine: (t.cuisine || '').split(';').slice(0, 2).map(c => c.trim().replace(/_/g, ' ')).join(', '), url: /^https?:\/\//.test(site) ? site : '' });
  }
  return out;
}
/* spots: [{ location, radius }]. Returns one list for each, in the same order. */
export async function read({ spots, http }) {
  const text = await http.getText(`${URL}?${new URLSearchParams({ data: query(spots) })}`, { timeout: 120000 }); if (!text.trim().startsWith('{')) throw new Error('the map server is busy');
  const d = JSON.parse(text); if (/error|timed out/i.test(d.remark || '')) throw new Error('the map server ran out of time');
  const all = parse(d); return spots.map(({ location, radius }) => all.map(p => [miles(location, p), p]).filter(([m]) => m < radius / 1609).sort((a, b) => a[0] - b[0]).slice(0, 250).map(x => x[1]));
}
