// Bon Appétit runs dining at many schools. Each hall's page carries its whole menu as data.
import { dish, hall, mealOf, minutes, number } from '../shared.js';
export const about = 'Bon Appétit cafe pages (cafebonappetit.com)';
const grab = (html, start, end) => { const out = []; for (let i = html.indexOf(start); i >= 0; i = html.indexOf(start, i + 1)) { const a = html.indexOf('{', i), nl = html.indexOf('\n', a), line = html.slice(a, nl).replace(/;\s*$/, ''); try { out.push(JSON.parse(line)); } catch { /* not a data line */ } } return out; };
export function parse(html, name) {
  const items = grab(html, 'Bamco.menu_items = ')[0] || {}, box = hall(name);
  for (const part of grab(html, 'Bamco.dayparts[')) {
    const meal = mealOf(part.label); if (!meal) continue; let some = false;
    for (const s of part.stations || []) for (const id of s.items || []) {
      const i = items[id]; if (!i) continue; const n = i.nutrition_details || {}, v = k => number(n[k]?.value), icons = Object.values(i.cor_icon || {}); some = true;
      box.add(meal, dish({ name: String(i.label).replace(/^[a-z]/, c => c.toUpperCase()), station: s.label, desc: i.description, cal: v('calories') ?? number(i.nutrition?.kcal), pro: v('proteinContent'), carb: v('carbohydrateContent'), fat: v('fatContent'), serving: n.servingSize ? `${n.servingSize.value} ${n.servingSize.unit}` : '', ingredients: i.ingredients, marks: icons, tagged: true, marked: true }));
    }
    if (some) box.open(part.label, minutes(part.starttime), minutes(part.endtime));
  }
  return box.empty ? null : box.h;
}
/* options.halls: [[page name, hall name]] */
export async function read({ url, options, date, http }) {
  const out = []; for (const [page, name] of options.halls) { const h = parse(await http.getText(`${url}/cafe/${page}/${date}/`), name); if (h) out.push(h); } return out;
}
