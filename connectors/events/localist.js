// Localist calendars. Their public read API is open to everyone (developer.localist.com).
import { plain } from '../shared.js';
export const about = 'Localist public API (/api/2/events)';
export function parse(data) {
  return (data.events || []).flatMap(({ event: e }) => (e.private || e.status !== 'live' ? [] : e.event_instances || []).map(({ event_instance: x }) => ({
    id: `${e.id}-${x.id}`, title: plain(e.title), host: (e.departments || []).map(d => plain(d.name))[0] || '', start: Date.parse(x.start), end: Date.parse(x.end || '') || 0, allDay: !!x.all_day,
    place: [plain(e.location_name || e.location), plain(e.room_number)].filter(Boolean).join(', ') || plain(e.address), lat: +e.geo?.latitude || null, lon: +e.geo?.longitude || null,
    text: [e.description_text || plain(e.description), e.ticket_cost].filter(Boolean).join(' '), registration: !!e.has_register, url: e.localist_url, rsvp: e.has_register ? e.ticket_url || e.localist_url : '' })));
}
export async function read({ url, http, days }) {
  const out = []; for (let page = 1; page <= 20; page++) { const d = await http.getJson(`${url}?days=${days}&pp=100&page=${page}`); out.push(...parse(d)); if (page >= (d.page?.total || 1)) break; } return out;
}
