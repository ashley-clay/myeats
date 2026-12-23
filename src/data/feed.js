// Loads one school's menus, events and places. The one rule that can never break: a file that belongs to
// another school is thrown away. There is no fallback school.
import { store } from '../core/store.js';

const BASE = 'data/';
const own = (data, id) => { if (!data || data.university !== id) throw new Error(`Expected data for ${id}, got ${data?.university || 'nothing'}`); return data; };

async function read(id, file, keep) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('bad school id');
  try {
    const r = await fetch(`${BASE}${id}/${file}`, { cache: 'no-cache' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('status ' + r.status);
    const data = own(await r.json(), id); store.set(`u.${id}.${keep}`, data); return data;
  } catch (e) {
    const saved = store.get(`u.${id}.${keep}`, null);
    if (saved && saved.university === id) return { ...saved, offline: true };
    throw e;
  }
}
export const loadMenu = (id, day) => read(id, `menus/${day}.json`, `menu.${day}`);
export const loadEvents = id => read(id, 'events.json', 'events');
export const loadPlaces = id => read(id, 'places.json', 'places');
export const loadStatus = () => fetch(BASE + 'status.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
