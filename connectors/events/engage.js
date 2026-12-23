// Engage (Campus Labs) student organization events, from the RSS feed each campus publishes. Host email addresses are never kept.
import { XMLParser } from 'fast-xml-parser';
import { plain } from '../shared.js';
export const about = 'Engage public RSS (/events.rss)';
export function parse(xml) {
  const items = new XMLParser({ ignoreAttributes: true, isArray: n => n === 'item' || n === 'host' || n === 'category' }).parse(xml)?.rss?.channel?.item || [];
  return items.filter(i => !/cancel/i.test(i.status || '')).map(i => ({ id: String(i.guid || i.link).split('/').pop(), title: plain(i.title), host: plain([].concat(i.host || [])[0]), start: Date.parse(i.start), end: Date.parse(i.end), allDay: false, place: plain(i.location), lat: null, lon: null, text: plain(i.description) + ([].concat(i.category || []).some(c => /free food/i.test(plain(c))) ? '. Free food' : ''), registration: false, url: i.link, rsvp: '' }));
}
export const read = async ({ url, http }) => parse(await http.getText(url));
