// Places to eat near campus, from OpenStreetMap through private.coffee's public Overpass server, about once a week per school.
// Data © OpenStreetMap contributors, Open Database License. The app shows that credit on the map.
import { plain } from '../shared.js';
export const about = 'OpenStreetMap (Overpass)';
export const URL = 'https://overpass.private.coffee/api/interpreter';
const HALL = /\bdining (?:hall|commons|center|centre)\b|\bcommons dining\b|\brefectory\b/i;
export const query = ({ lat, lon }, radius) => `[out:json][timeout:60];nwr(around:${radius},${lat},${lon})[name][~"^(amenity|shop)$"~"^(restaurant|cafe|fast_food|food_court|canteen|bakery|ice_cream)$"];out center tags 300;`;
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
export async function read({ location, radius, http }) { return parse(await http.getJson(`${URL}?${new URLSearchParams({ data: query(location, radius) })}`, { timeout: 90000 })); }
