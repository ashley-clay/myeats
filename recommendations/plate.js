// Builds one plate from one dining hall: a main, up to three sides, and something sweet or a fruit.
// Every choice is a score made of plain rules, so the app can always say why it picked something.
import { whyNot, words } from './rules.js';
import { tasteScore } from './taste.js';
import { cuisineOf } from './cuisine.js';

export const SLOTS = ['main', 's1', 's2', 's3', 'cup'];
export function buildPlate(list, p, share, seed = 0, taste = null) {
  const budget = p.cal * share, ok = list.filter(i => i.role !== 'extra' && !whyNot(i, p));
  if (!ok.length) return null;
  const liked = words(p.likes), like = i => liked.filter(w => i.name.toLowerCase().includes(w)).length;
  const s = i => like(i) * 5 + tasteScore(i, taste) + (p.cuisines || []).filter(c => cuisineOf(i.name) === c).length * 3 + Math.min(4, (i.pro || 0) / Math.max(60, i.cal) * 40) * (p.goal === 'protein' ? 2 : 1);
  const VEG = new Set(['broccoli', 'carrot', 'leafy-green', 'green-salad', 'bell-pepper', 'tomato', 'mushroom', 'cucumber', 'ear-of-corn', 'beans', 'roasted-sweet-potato']), bit = i => /crumble|shredded|sliced|chopped|diced|crouton|topping|garnish/i.test(i.name);
  const sm = i => s(i) + Math.min(1, i.cal / (budget * .4)) * 4, ss = i => s(i) * .5 + (VEG.has(i.kind) ? 3 : 0) + (i.kind === 'bacon' && share > .3 ? -3 : 0) + (bit(i) ? -4 : 0) + (i.kind === 'cheese-wedge' ? -6 : 0) + Math.min(1, i.cal / 60);
  const DRINK = new Set(['hot-beverage', 'glass-of-milk', 'cup-with-straw', 'chocolate-bar']), sw = i => s(i) * .3 + like(i) * 4 + (DRINK.has(i.kind) ? -4 : 0) + (bit(i) || /syrup|sprinkle|dried|coconut|jam|jelly/i.test(i.name) ? -5 : 0);
  const by = r => ok.filter(i => i.role === r).sort((a, b) => s(b) - s(a));
  let mains = by('main').sort((a, b) => sm(b) - sm(a)); if (!mains.length) mains = by('side');
  const out = {}, used = new Set(), take = (slot, i, n = 1) => { out[slot] = { ...i, n }; used.add(i.name); };
  const cal = () => Object.values(out).reduce((a, i) => a + i.cal * i.n, 0);
  const fits = mains.filter(i => i.cal <= budget * .85), M = fits.length ? fits : mains;
  if (M.length) { const m = M[seed % M.length]; take('main', m, m.cal && m.cal < budget * .3 ? 2 : 1); }
  const sides = by('side').sort((a, b) => ss(b) - ss(a)).filter(i => !used.has(i.name) && i.cal >= 5);
  const off = seed * 2; let last = '';
  for (const slot of ['s1', 's2', 's3']) {
    const left = budget * 1.05 - cal();
    const pool = sides.slice(off % Math.max(1, sides.length)).concat(sides.slice(0, off % Math.max(1, sides.length)));
    const pick = pool.find(i => !used.has(i.name) && i.cal <= left - (slot === 's3' ? budget * .1 : 0) && i.kind !== last && !Object.values(out).some(o => o.kind === i.kind));
    if (pick && (slot !== 's3' || cal() < budget * .75)) { take(slot, pick); last = pick.kind; }
  }
  const sweets = by('sweet').sort((a, b) => sw(b) - sw(a)).filter(i => i.cal <= Math.max(120, budget * 1.12 - cal()));
  if (sweets.length) take('cup', sweets[seed % sweets.length]);
  return { items: out, score: Object.values(out).reduce((a, i) => a + (i.role === 'main' ? sm(i) + 5 : i.role === 'side' ? ss(i) : sw(i)), 0) + Math.min(1, cal() / budget) * 3, cal: cal() };
}

/* One short, true sentence about why this plate was picked. */
export function whyThis(items, p, taste = null) {
  const liked = words(p.likes), hit = items.find(i => liked.some(w => i.name.toLowerCase().includes(w)));
  if (hit) return `Has ${hit.name}, and you asked for more like it.`;
  const cuisine = items.find(i => (p.cuisines || []).includes(cuisineOf(i.name)));
  if (cuisine) return `${cuisine.name} is one of your favorite kinds of food.`;
  const learned = [...items].sort((a, b) => tasteScore(b, taste) - tasteScore(a, taste))[0];
  if (learned && tasteScore(learned, taste) >= 1.5) return `You have liked food like ${learned.name} before.`;
  if (p.goal === 'protein') return 'The dishes with more protein came first.';
  if (p.diet !== 'none' || p.allergies?.length) return 'Everything here passed your food rules.';
  return items.some(i => i.role === 'sweet') ? 'A main, some sides and something sweet from today’s menu.' : 'A main and some sides from today’s menu.';
}
