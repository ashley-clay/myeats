// Turns a student's own log into gentle facts: hall comparisons, weekly variety and passport stamps.
// No streaks and no scores for eating less. Variety is described, never graded.
import { fill } from './kinds.js';
import { whyNot } from './rules.js';
import { tasteScore } from './taste.js';
import { cuisineOf } from './cuisine.js';

const GROUPS = [
  ['Vegetables', new Set(['broccoli', 'carrot', 'leafy-green', 'green-salad', 'bell-pepper', 'tomato', 'mushroom', 'cucumber', 'ear-of-corn', 'roasted-sweet-potato'])],
  ['Fruit', new Set(['strawberry', 'blueberries', 'tangerine', 'banana', 'red-apple', 'grapes', 'melon', 'pineapple', 'watermelon', 'peach'])],
  ['Beans and nuts', new Set(['beans', 'peanuts', 'falafel'])],
  ['Fish and seafood', new Set(['fish', 'fried-shrimp', 'sushi'])]
];

/* How each hall looks for one student and one meal. Everything is counted from the posted menu. */
export function compareHalls(halls, meal, profile, taste, ratings = {}) {
  return halls.map(h => {
    const all = (h.meals[meal] || []).map(fill).filter(i => i.role !== 'extra'), fits = all.filter(i => !whyNot(i, profile));
    const mains = fits.filter(i => i.role === 'main'), marked = all.filter(i => i.tagged);
    const veg = marked.filter(i => i.tags?.some(t => t === 'vegetarian' || t === 'vegan'));
    const protein = fits.filter(i => !i.est && i.pro != null).sort((a, b) => b.pro - a.pro)[0] || null;
    const mine = all.map(i => ratings[i.name.toLowerCase()]).filter(Boolean);
    return { id: h.id, name: h.name, dishes: all.length, fits: fits.length, mains: mains.length, vegetarian: marked.length ? veg.length : null, protein,
      yours: mine.length ? mine.reduce((a, b) => a + b, 0) / mine.length : null, match: fits.reduce((a, i) => a + Math.max(0, tasteScore(i, taste)), 0) + mains.length * 1.5 + fits.length * .15 };
  }).filter(h => h.dishes).sort((a, b) => b.match - a.match);
}

/* days: [{ day, items }] for the last week */
export function weekInsights(days) {
  const items = days.flatMap(d => d.items), names = new Set(items.map(i => i.name.toLowerCase()));
  if (items.length < 3) return [];
  const out = [`You ate ${names.size} different foods in the last seven days.`];
  const cuisines = [...new Set(items.map(i => cuisineOf(i.name)).filter(Boolean))];
  if (cuisines.length > 1) out.push(`Your week covered ${cuisines.slice(0, 4).join(', ')} food.`);
  const had = GROUPS.filter(([, set]) => items.some(i => set.has(i.kind))).map(g => g[0]);
  if (had.length) out.push(`${had.join(', ')} showed up on your plates.`);
  const count = {}; for (const i of items) count[i.name] = (count[i.name] || 0) + 1;
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  if (top[1] > 2) out.push(`${top[0]} was your most eaten food, ${top[1]} times.`);
  return out;
}

export const STAMPS = [
  { id: 'dishes5', name: 'Five new dishes', hint: 'Log five different foods', need: 5, count: s => s.foods },
  { id: 'dishes25', name: 'Menu explorer', hint: 'Log 25 different foods', need: 25, count: s => s.foods },
  { id: 'halls3', name: 'Hall hopper', hint: 'Eat at three dining halls', need: 3, count: s => s.halls },
  { id: 'cuisines3', name: 'Around the world', hint: 'Try three kinds of cuisine', need: 3, count: s => s.cuisines },
  { id: 'event1', name: 'Free food finder', hint: 'Go to a campus food event', need: 1, count: s => s.events },
  { id: 'event5', name: 'Event regular', hint: 'Go to five food events', need: 5, count: s => s.events },
  { id: 'place1', name: 'Off the meal plan', hint: 'Visit a campus restaurant or cafe', need: 1, count: s => s.places },
  { id: 'truck1', name: 'Curb service', hint: 'Try a food truck', need: 1, count: s => s.trucks },
  { id: 'rated10', name: 'Food critic', hint: 'Rate ten foods', need: 10, count: s => s.rated },
  { id: 'shared1', name: 'Table for two', hint: 'Share a plate with a friend', need: 1, count: s => s.shared }
];
export function passport({ log = [], visits = [], ratings = {}, shared = 0 }) {
  const s = { foods: new Set(log.map(i => i.name.toLowerCase())).size, halls: new Set(log.map(i => i.hall).filter(Boolean)).size, cuisines: new Set(log.map(i => cuisineOf(i.name)).filter(Boolean)).size,
    events: visits.filter(v => v.type === 'event').length, places: visits.filter(v => v.type === 'place').length, trucks: visits.filter(v => v.type === 'truck').length, rated: Object.keys(ratings).length, shared };
  return STAMPS.map(({ count, ...st }) => ({ ...st, have: Math.min(st.need, count(s)), got: count(s) >= st.need }));
}
