// A dining hall's "today" is the campus's today, not the phone's, so every date goes through the school's time zone.
export const dayKey = (d = new Date(), timeZone) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const addDays = (key, n) => { const d = new Date(key + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const hourIn = (timeZone, d = new Date()) => +new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(d);
export const minutesIn = (timeZone, d = new Date()) => { const [h, m] = new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).split(':'); return h * 60 + +m; };
export const longDay = key => new Date(key + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const shortDay = key => new Date(key + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
export const clock = (ms, timeZone) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone });
export function dayWord(ms, timeZone, now = Date.now()) {
  const a = dayKey(new Date(ms), timeZone), b = dayKey(new Date(now), timeZone), n = Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
  return n <= 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 7 ? new Date(a + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) : new Date(a + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
export const ago = ms => { const m = Math.round((Date.now() - ms) / 6e4); return m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : m < 2880 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
