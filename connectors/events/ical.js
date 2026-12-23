// Any calendar that publishes an iCalendar (.ics) feed: CampusGroups, LiveWhale, Google Calendar and many more.
import ical from 'node-ical';
import { plain } from '../shared.js';
export const about = 'iCalendar feeds (.ics)';
const text = v => plain(v && typeof v === 'object' ? v.val : v);
export function parse(ics, { host = '' } = {}, now = Date.now(), days = 45) {
  const out = [], until = now + days * 864e5;
  for (const e of Object.values(ical.sync.parseICS(ics))) {
    if (e.type !== 'VEVENT' || !e.start || e.status === 'CANCELLED') continue; const len = e.end ? e.end - e.start : 0;
    const starts = e.rrule ? e.rrule.between(new Date(now - 864e5), new Date(until), true).slice(0, 20) : [e.start], geo = e.geo || {};
    for (const s of starts) { const start = +s; if (start + len < now || start > until) continue; out.push({ id: `${e.uid}-${start}`, title: text(e.summary), host: text(e.organizer?.params?.CN || e.organizer) .replace(/^mailto:.*/i, '') || host, start, end: start + len, allDay: e.datetype === 'date', place: text(e.location).replace(/^sign in to.*/i, ''), lat: +geo.lat || null, lon: +geo.lon || null, text: text(e.description), registration: /\b(rsvp|register|sign up)\b/i.test(text(e.description)), url: typeof e.url === 'object' ? e.url?.val : e.url, rsvp: '' }); }
  }
  return out;
}
export const read = async ({ url, options, http, days }) => parse(await http.getText(url, { timeout: 90000 }), options, Date.now(), days);
