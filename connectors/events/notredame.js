// Notre Dame's events calendar, from its public JSON.
import { plain } from '../shared.js';
export const about = 'Notre Dame events JSON';
export const parse = d => (d.elements || []).filter(e => !e.is_deleted).map(e => ({ id: String(e.id), title: plain(e.title), host: '', start: Date.parse(e.start_at), end: Date.parse(e.end_at), allDay: !!e.all_day, place: plain(e.location), lat: null, lon: null, text: plain(e.content), registration: /\bregist(?:er|ration)\b/i.test(plain(e.content)), url: e.url, rsvp: '' }));
export async function read({ url, http }) { const out = []; for (let p = 1; p <= 12; p++) { const d = await http.getJson(`${url}?page=${p}`); out.push(...parse(d)); if (!d.paginator?.next_page) break; } return out; }
