// USC Hospitality's own menu feed, the one its menu page reads.
import { dish, hall, mealOf } from '../shared.js';
export const about = 'USC residential dining feed';
export function parse(data, name) {
  const box = hall(name);
  for (const m of Object.values(data?.meals || {})) for (const s of Object.values(m.stations || {})) for (const i of Object.values(s.menu || {})) box.add(mealOf(m.name), dish({ name: i.item, station: s.station, marks: [...(i.allergens || []), ...(i.preferences || [])].map(x => x.replace(/-/g, ' ')), tagged: true, marked: true }));
  return box.empty ? null : box.h;
}
export async function read({ url, options, date, http }) {
  const [y, m, d] = date.split('-'), out = [];
  for (const [code, name] of options.halls) { const h = parse(await http.getJson(`${url}/${code}/?y=${y}&m=${m}&d=${d}`), name); if (h) out.push(h); }
  return out;
}
