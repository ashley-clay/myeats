// Reads one school's sources with its connectors. Used by run.js (the scheduled job) and check.js (testing one school).
import MENUS from '../connectors/menus/index.js';
import EVENTS from '../connectors/events/index.js';
import * as places from '../connectors/places/openstreetmap.js';
import { foodIn, openTo } from '../connectors/food-words.js';
import { miles } from '../src/core/geo.js';
import * as web from './http.js';

export const todayOnly = u => !!MENUS[u.dining?.connector]?.todayOnly;
const stamp = () => new Date().toISOString();

export async function readMenu(u, date, http = web) {
  const { connector, url, options = {}, page } = u.dining, c = MENUS[connector]; if (!c) throw new Error(`There is no menu connector called "${connector}"`);
  const halls = await c.read({ url, options, date, http });
  return { university: u.id, date, source: { name: `${u.short} dining`, url: page }, fetchedAt: stamp(), halls };
}

/* Keeps upcoming events that name food in their own words. Months-long listings and events far from campus are left out. */
export function foodEvents(list, u, now = Date.now()) {
  const seen = new Set, out = [];
  for (const e of list) {
    if (!(e.start > 0)) continue; const end = e.end > e.start ? e.end : e.start + 36e5; if (end < now || end - e.start > 3 * 864e5) continue;
    if (/^(?:online|virtual|zoom)\b/i.test(e.place || '') || (e.lat != null && miles(u.location, e) > 25)) continue;
    const f = foodIn(e.title, e.text); if (!f) continue; const key = `${e.title.toLowerCase()}|${e.start}`; if (seen.has(key)) continue; seen.add(key);
    const { text, ...rest } = e; out.push({ ...rest, end, ...f, open: e.open || openTo(text) });
  }
  return out.sort((a, b) => a.start - b.start);
}
export async function readEvents(u, http = web, days = 45) {
  const all = [], failed = [];
  for (const s of u.events.sources) try { const c = EVENTS[s.connector]; if (!c) throw new Error(`There is no event connector called "${s.connector}"`); all.push(...await c.read({ url: s.url, options: s.options || {}, http, days, tz: u.timezone })); } catch (e) { failed.push(`${s.name}: ${e.message}`); }
  if (failed.length === u.events.sources.length) throw new Error(failed.join('. '));
  return { university: u.id, fetchedAt: stamp(), read: all.length, events: foodEvents(all, u) };
}
export async function readPlaces(schools, http = web) { const lists = await places.read({ spots: schools.map(u => ({ location: u.location, radius: u.places.radius })), http }); return schools.map((u, i) => ({ university: u.id, fetchedAt: stamp(), places: lists[i] })); }
