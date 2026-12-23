// Bedework calendars (Duke), from the JSON feed on the calendar's own feed builder.
import { plain } from '../shared.js';
export const about = 'Bedework JSON feed';
const utc = s => Date.parse(String(s).replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, '$1-$2-$3T$4:$5:$6Z'));
export const parse = d => (d.events || []).map(x => x.event || x).filter(e => e.status !== 'CANCELLED').map(e => { const x = e.xproperties || {}, reg = x.X_BEDEWORK_REGISTRATION_START; return { id: `${e.guid}-${e.start.utcdate}`, title: plain(e.summary), host: plain(e.contact?.name || ''), start: utc(e.start.utcdate), end: utc(e.end?.utcdate), allDay: e.start.allday === 'true', place: plain(e.location?.address), lat: null, lon: null, text: [plain(e.description), plain(e.cost)].filter(Boolean).join('. '), registration: !!reg, url: /^https:/.test(e.link || '') ? e.link : '', rsvp: '' }; });
export const read = async ({ url, http, days }) => parse(await http.getJson(`${url}?future_days=${days}`, { timeout: 90000 }));
