// Optional alerts. They are worked out on the device: there is no push server and nothing to sign up for.
import { S, sid, school, favs, halls, MEALS } from './state.js';
import { store } from './core/store.js';
import { clock } from './core/dates.js';
import { KINDS } from './data/reports.js';

export const ALERTS = [['favorites', 'A favorite food is being served'], ['soon', 'A food event starts within two hours'], ['new', 'A new food event was posted'], ['menu', 'My dining halls posted today’s menu'], ['reports', 'A student found food']];

/* Everything worth saying right now that has not been said today. Pure, so tests can check it. */
export function due({ alerts, day, now, menu, events, reports, favorites, seen, known, timeZone, halls: mine = [] }) {
  const out = [], add = (id, title, body, to) => { if (!seen.includes(id)) out.push({ id, title, body, to }); };
  if (alerts.includes('favorites')) for (const h of menu?.halls || []) for (const [m, name] of MEALS) for (const i of h.meals[m] || []) if (favorites.includes(i.name.toLowerCase())) add(`fav:${day}:${i.name.toLowerCase()}`, `${i.name} is out today`, `${h.name}, ${name.toLowerCase()}`, 'campus');
  if (alerts.includes('menu') && menu?.halls?.length) { const l = menu.halls.filter(h => !mine.length || mine.includes(h.name)); if (l.length) add(`menu:${day}`, 'Today’s menus are up', l.slice(0, 3).map(h => h.name).join(', '), 'plate'); }
  if (alerts.includes('soon')) for (const e of events || []) if (e.start > now && e.start - now < 72e5) add(`soon:${e.id}`, `Food soon: ${e.title}`, `${clock(e.start, timeZone)}${e.place ? ` at ${e.place}` : ''}`, 'discover');
  if (alerts.includes('new') && known) { const n = (events || []).filter(e => e.end > now && !known.includes(e.id)); if (n.length) add(`new:${n.map(e => e.id).sort().join()}`.slice(0, 200), n.length === 1 ? `New food event: ${n[0].title}` : `${n.length} new food events`, n[0].place || '', 'discover'); }
  if (alerts.includes('reports')) for (const r of reports || []) if (r.kind === 'found' || r.kind === 'has') add(`rep:${r.id}`, KINDS[r.kind], r.place, 'discover');
  return out;
}
export async function check(say) {
  const id = sid(); if (!id || !S.P.alerts.length) return;
  const seen = store.get('seen', []), known = store.get(`u.${id}.known`, null);
  const list = due({ alerts: S.P.alerts, day: S.day, now: Date.now(), menu: S.menu, events: S.events, reports: S.reports, favorites: favs().map(f => f.name.toLowerCase()), seen, known, timeZone: school().timezone, halls: S.P.halls });
  if (S.events) store.set(`u.${id}.known`, S.events.map(e => e.id));
  if (!list.length) return; store.set('seen', [...seen, ...list.map(a => a.id)].slice(-300));
  if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) { const r = await navigator.serviceWorker.ready.catch(() => null); if (r) { for (const a of list.slice(0, 3)) r.showNotification(a.title, { body: a.body, tag: a.id, icon: 'icon-192.png', data: { to: a.to } }); return; } }
  say(list[0].title + (list[0].body ? `. ${list[0].body}` : ''));
}
/* The installed Android app can look for food events while it is closed. The service worker needs a small note of what to look for. */
export async function background() {
  try {
    const c = await caches.open('myeats-alerts'); await c.put('config', new Response(JSON.stringify({ id: sid(), alerts: S.P.alerts, favorites: favs().map(f => f.name.toLowerCase()), timeZone: school()?.timezone, seen: store.get('seen', []) })));
    const r = await navigator.serviceWorker.ready; if (!('periodicSync' in r)) return;
    if (S.P.alerts.some(a => ['soon', 'favorites'].includes(a))) await r.periodicSync.register('food', { minInterval: 36e5 }); else await r.periodicSync.unregister('food');
  } catch { /* the browser said no: alerts still show when the app opens */ }
}
