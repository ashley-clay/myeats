// Villanova Dining's menu tool: one small request for each hall and meal, with full nutrition.
import { dish, hall, mealOf, number } from '../shared.js';
export const about = 'Villanova dining hall menus';
const title = s => s.toLowerCase().replace(/(^|[\s(/-])\w/g, c => c.toUpperCase());
export const parse = data => (data.menu || []).map(i => dish({ name: i.itemName, station: i.course && (i.course === i.course.toUpperCase() ? title(i.course) : i.course), cal: number(i.calories), pro: number(i.protein), carb: number(i.carbohydrate), fat: number(i.fat), serving: i.portion?.toLowerCase(), marks: [...(i.allergens || '').split(','), i.vegan ? 'vegan' : '', i.vegitarian || i.lactoOvo ? 'vegetarian' : ''], tagged: true, marked: true })).filter(Boolean);
export async function read({ url, options, date, http }) {
  const [y, m, d] = date.split('-'), out = [];
  for (const [code, name] of options.halls) {
    const box = hall(name);
    for (const meal of options.meals) for (const i of parse(JSON.parse(await http.getText(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ command: 'Menu', hall: code, date: `${m}/${d}/${y}`, meal }).toString() })))) box.add(mealOf(meal), i);
    if (!box.empty) out.push(box.h);
  }
  return out;
}
