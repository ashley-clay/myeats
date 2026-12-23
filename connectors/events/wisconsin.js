// UW-Madison's today.wisc.edu, from its documented API.
import { plain } from '../shared.js';
export const about = 'today.wisc.edu API';
export const parse = l => l.map(e => ({ id: `${e.id}-${e.startDateUnix}`, title: plain(e.title), host: plain(e.sponsor), start: e.startDateUnix * 1000, end: (e.endDateUnix || 0) * 1000, allDay: !!e.allDayEvent, place: plain(e.building?.name), lat: e.building?.latlng?.[0] || null, lon: e.building?.latlng?.[1] || null, text: [plain(e.subtitle), plain(e.description), plain(e.cost)].filter(Boolean).join('. '), registration: false, url: `https://today.wisc.edu/events/view/${e.id}`, rsvp: '' }));
export async function read({ url, http }) { const out = []; for (let p = 1; p <= 25; p++) { const l = parse(await http.getJson(`${url}?page=${p}`)); out.push(...l); if (!l.length) break; } return out; }
