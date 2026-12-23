// LiveWhale calendars. Their JSON feed is public on every LiveWhale site.
import { plain } from '../shared.js';
export const about = 'LiveWhale public JSON (/live/json/v2/events)';
const FIELDS = 'location,location_latitude,location_longitude,summary,description,cost,has_registration,group_title';
export const parse = d => (d.data || d).filter(e => !e.is_canceled).map(e => ({ id: `${e.id}-${e.date_ts}`, title: plain(e.title), host: plain(e.group_title || e.group || ''), start: e.date_ts * 1000, end: (e.date2_ts || 0) * 1000, allDay: !!e.is_all_day, place: plain(e.location_title || e.location), lat: +e.location_latitude || null, lon: +e.location_longitude || null, text: [plain(e.summary), plain(e.description), plain(e.cost)].filter(Boolean).join('. '), registration: !!e.has_registration, url: e.url, rsvp: e.has_registration ? e.url : '' }));
export async function read({ url, http, days }) {
  const out = [], until = Date.now() + days * 864e5;
  for (let page = 1; page <= 15; page++) { const d = await http.getJson(`${url}/live/json/v2/events/response_fields/${FIELDS}${page > 1 ? `/page/${page}` : ''}`, { timeout: 60000 }), l = parse(d); out.push(...l); if (!l.length || page >= (d.meta?.total_pages || 1) || l.at(-1).start > until) break; }
  return out;
}
