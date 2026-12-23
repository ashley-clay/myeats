// Learns what a student likes from what they do: rating, favoriting, eating and swapping.
// It is a small table of word scores kept on the device. Nothing is sent anywhere.
import { kindOf } from './kinds.js';
import { cuisineOf } from './cuisine.js';

const SKIP = new Set('with and the of in on a style house made fresh local organic classic served homemade roasted grilled baked fried'.split(' '));
export const LESSON = { favorite: 1.5, unfavorite: -1.5, ate: .4, swappedAway: -.4, picked: .7, rated: stars => (stars - 3) * .8 };

const features = item => {
  const name = String(item.name || '').toLowerCase();
  const list = name.split(/[^a-z]+/).filter(w => w.length > 3 && !SKIP.has(w)).map(w => 'w:' + w);
  list.push('k:' + kindOf(name));
  const c = cuisineOf(name); if (c) list.push('c:' + c);
  return list;
};

/* Returns a new table; scores stay between -4 and 4 so one bad day never decides everything. */
export function learn(taste, item, amount) {
  const next = { ...taste };
  for (const f of features(item)) {
    const v = Math.max(-4, Math.min(4, (next[f] || 0) + amount));
    if (Math.abs(v) < .05) delete next[f]; else next[f] = +v.toFixed(2);
  }
  return next;
}
export function tasteScore(item, taste) {
  if (!taste) return 0;
  const f = features(item).map(k => taste[k] || 0);
  return f.length ? f.reduce((a, b) => a + b, 0) / Math.sqrt(f.length) : 0;
}
export const topTastes = (taste, n = 5) => Object.entries(taste || {}).filter(([k, v]) => v >= .8 && !k.startsWith('k:')).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k.slice(2));
