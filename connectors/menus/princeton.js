// Princeton Campus Dining: one page for each hall, with nutrition, ingredients and allergens for every dish.
import { parse as dom } from 'node-html-parser';
import { dish, hall, mealOf, number, plain } from '../shared.js';
export const about = 'Princeton Campus Dining menu pages';
export function parse(html, name) {
  const box = hall(name);
  for (const card of dom(html, { comment: false }).querySelectorAll('.mealCard')) {
    const meal = mealOf(plain(card.querySelector('.card-header')?.childNodes[0]?.rawText)); let station = '';
    for (const el of card.querySelectorAll('.mealStation, .accordion-item')) {
      if (el.classList.contains('mealStation')) { station = plain(el.innerHTML); continue; }
      const facts = Object.fromEntries([...(el.querySelector('.nutritionFact')?.innerHTML || '').matchAll(/<strong>(.*?)<\/strong>(.*?)<br\s*\/?>/gs)].map(([, k, v]) => [plain(k).replace(/:$/, '').toLowerCase(), plain(v)]));
      const allergens = (facts.allergens || '').split(','), title = plain(el.querySelector('.title')?.innerHTML), diets = el.querySelectorAll('img').map(i => i.getAttribute('alt') || i.getAttribute('title') || '');
      box.add(meal, dish({ name: title, station, cal: number(facts.calories), pro: number(facts.protein), carb: number(facts['total carbohydrates']), fat: number(facts['total fat']), serving: facts['serving size'], ingredients: facts.ingredients, marks: [...allergens, ...diets], tagged: diets.some(d => /veg/i.test(d)), marked: !!facts.allergens }));
    }
  }
  return box.empty ? null : box.h;
}
export async function read({ url, options, date, http }) {
  const [y, m, d] = date.split('-').map(Number), out = [];
  for (const [num, name] of options.halls) { const h = parse(await http.getText(`${url}?${new URLSearchParams({ myaction: 'read', sName: 'Princeton University Campus Dining', dtdate: `${m}/${d}/${y}`, locationNum: num, locationName: name, naFlag: '1' })}`), name); if (h) out.push(h); }
  return out;
}
