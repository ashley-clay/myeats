// The one place that knows who the student is, which school is picked and what is on their plates.
import { store } from './core/store.js';
import { dayKey, hourIn, addDays } from './core/dates.js';
import { byId } from './data/universities.js';
import { fill } from '../recommendations/kinds.js';
import { buildPlate, SLOTS } from '../recommendations/plate.js';
import { learn, LESSON } from '../recommendations/taste.js';

export const MEALS = [['breakfast', 'Breakfast', .25], ['lunch', 'Lunch', .35], ['dinner', 'Dinner', .4]];
export const mealName = k => MEALS.find(m => m[0] === k)?.[1] || '';
export const DIETS = [['none', 'I eat everything'], ['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['pescatarian', 'Pescatarian'], ['halal', 'Halal'], ['kosher', 'Kosher'], ['gluten-free', 'Gluten-free']];
const PROFILE = { school: '', other: '', color: '#e5402b', diet: 'none', allergies: [], never: '', likes: '', dislikes: '', cuisines: [], meals: ['breakfast', 'lunch', 'dinner'], halls: [], goal: 'balanced', cal: 2000, pro: 90, numbers: true, reports: true, alerts: [], classes: [], name: '', ready: false };

export const S = { P: { ...PROFILE, ...store.get('profile', {}) }, day: '', meal: 'lunch', menu: null, menuState: 'idle', events: null, eventState: 'idle', places: null, reports: [], status: null, plates: {}, log: [], here: null };
export const saveProfile = () => store.set('profile', S.P);
export const resetProfile = () => { S.P = { ...PROFILE, allergies: [], cuisines: [], halls: [], alerts: [], classes: [], meals: [...PROFILE.meals] }; };

const hue = n => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ['#b3102b', '#0f3b7a', '#1f5b3a', '#4a2583', '#a94707', '#0b6470', '#7b1833', '#23262b'][h % 8]; };
/* The picked school. A school that is not in the directory still works with pasted menus. */
export function school() {
  if (S.P.school === 'other') return { id: 'other', name: S.P.other, short: S.P.other, colors: { felt: hue(S.P.other), letters: '#ffffff' }, dining: { status: 'unavailable' }, events: { status: 'unavailable', sources: [] } };
  return byId(S.P.school);
}
export const sid = () => S.P.school;
export const tz = () => school()?.timezone;

/* Switching schools empties everything that belonged to the old one before anything new loads. */
export function setSchool(id, other = '') {
  if (S.P.school === id && S.P.other === other) return;
  Object.assign(S.P, { school: id, other, halls: [] });
  Object.assign(S, { menu: null, menuState: 'idle', events: null, eventState: 'idle', places: null, reports: [], plates: {} });
  S.P.color = school()?.colors.felt || PROFILE.color; startDay();
}
export function startDay() {
  S.day = dayKey(new Date(), tz()); S.log = store.get('log.' + S.day, []); S.plates = sid() ? store.get(`u.${sid()}.plates.${S.day}`, {}) : {};
  const saved = sid() ? store.get(`u.${sid()}.menu.${S.day}`, null) : null; S.menu = saved && saved.university === sid() ? saved : null;
  const h = hourIn(tz()), now = h < 10 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner'; S.meal = S.P.meals.includes(now) || !S.P.meals.length ? now : S.P.meals[0];
}

/* ---------- plates ---------- */
export const halls = () => S.menu?.halls || [];
const wanted = () => { const l = halls().filter(h => !S.P.halls.length || S.P.halls.includes(h.name)); return l.length ? l : halls(); };
const isHall = h => /dining|commons|college|residential|servery|house|refectory/i.test(h.name) ? 3 : 0;
export const taste = () => store.get('taste', {});
export const teach = (item, amount) => store.set('taste', learn(taste(), item, amount));
export function autoPlate(meal, seed = 0, from = wanted()) {
  const share = MEALS.find(m => m[0] === meal)[2], t = taste();
  const options = from.map(h => ({ h, p: buildPlate((h.meals[meal] || []).map(fill), S.P, share, 0, t) })).filter(o => o.p).sort((a, b) => b.p.score + isHall(b.h) - a.p.score - isHall(a.h));
  if (!options.length) return null;
  const o = options[seed % options.length], p = buildPlate((o.h.meals[meal] || []).map(fill), S.P, share, Math.floor(seed / options.length), t);
  return { hall: o.h.name, items: p.items, seed };
}
export function fillPlates(force) {
  for (const [k] of MEALS) {
    if (!force && S.plates[k]?.touched || eaten(k)) continue;
    const p = autoPlate(k, force ? 0 : S.plates[k]?.seed || 0); if (p) S.plates[k] = p; else if (!S.plates[k]?.touched) delete S.plates[k];
  }
  savePlates();
}
export const savePlates = () => store.set(`u.${sid()}.plates.${S.day}`, S.plates);
export const onPlate = k => SLOTS.map(s => [s, S.plates[k]?.items[s]]).filter(x => x[1]);
export const items = k => onPlate(k).map(x => x[1]);
export const freeSlot = k => SLOTS.find(s => !S.plates[k]?.items[s]);
export function put(k, item, slot) {
  const p = S.plates[k] ||= { hall: item.hall || halls()[0]?.name || 'My plate', items: {} };
  const order = item.role === 'main' ? ['main', 's1', 's2', 's3', 'cup'] : item.role === 'sweet' ? ['cup', 's3', 's2', 's1'] : ['s1', 's2', 's3', 'cup'];
  const s = slot || order.find(x => !p.items[x]) || (item.role === 'main' ? 'main' : item.role === 'sweet' ? 'cup' : 's3');
  p.items[s] = { ...item, n: item.n || 1 }; p.touched = true; savePlates();
}

/* ---------- the log ---------- */
export const eaten = k => S.log.some(i => i.meal === k && i.tray);
export const saveLog = () => store.set('log.' + S.day, S.log);
export const sum = l => l.reduce((a, i) => { const n = i.n || 1; return { cal: a.cal + (+i.cal || 0) * n, pro: a.pro + (+i.pro || 0) * n, carb: a.carb + (+i.carb || 0) * n, fat: a.fat + (+i.fat || 0) * n }; }, { cal: 0, pro: 0, carb: 0, fat: 0 });
export const logDays = n => [...Array(n)].map((_, i) => { const day = addDays(S.day, i - n + 1); return { day, items: day === S.day ? S.log : store.get('log.' + day, []) }; });
export const allLogs = () => store.keys().filter(k => /^log\.\d/.test(k)).sort().flatMap(k => store.get(k, []));

/* ---------- favorites and ratings ---------- */
export const favs = () => store.get('favorites', []);
export const isFav = name => favs().some(f => f.name.toLowerCase() === name.toLowerCase());
export function toggleFav(item) {
  const l = favs(), on = isFav(item.name);
  store.set('favorites', on ? l.filter(f => f.name.toLowerCase() !== item.name.toLowerCase()) : [...l, { name: item.name, kind: item.kind }]);
  teach(item, on ? LESSON.unfavorite : LESSON.favorite); return !on;
}
export const ratings = () => store.get('ratings', {});
export function rate(item, stars) { const r = ratings(), k = item.name.toLowerCase(), old = r[k]; if (old) teach(item, -LESSON.rated(old)); if (old === stars) delete r[k]; else { r[k] = stars; teach(item, LESSON.rated(stars)); } store.set('ratings', r); }
