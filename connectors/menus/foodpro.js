// FoodPro's classic "NetMenu" pages, one page for each hall and meal.
import { parse as dom } from 'node-html-parser';
import { dish, hall, mealOf, plain } from '../shared.js';
export const about = 'FoodPro NetMenu pages (longmenu.aspx)';
export function parse(html) {
  let station = ''; const out = [], root = dom(html);
  for (const row of root.querySelectorAll('tr')) {
    if (row.querySelector('tr')?.querySelector('a[href*="label.aspx"]') && row.querySelectorAll('a[href*="label.aspx"]').length > 1) continue;
    const link = row.querySelector('a[href*="label.aspx"]'), head = row.querySelector('.longmenucolmenucat') || (!link && row.querySelector('td strong'));
    if (head && !link) { station = plain(head.innerHTML).replace(/^-+\s*|\s*-+$/g, ''); continue; }
    if (link) out.push(dish({ name: link.innerHTML, station, serving: plain(row.querySelector('.longmenucolportions')?.innerHTML), marks: row.querySelectorAll('img').map(i => (i.getAttribute('alt') || '').replace(/ Icon$/i, '')), tagged: true, marked: true }));
  }
  return out.filter(Boolean);
}
/* options.halls: [[location number, hall name]], options.meals: the meal names the site uses, options.query: anything else the site needs */
export async function read({ url, options, date, http }) {
  const [y, m, d] = date.split('-').map(Number), out = [];
  for (const [num, name] of options.halls) {
    const box = hall(name);
    for (const meal of options.meals) for (const i of parse(await http.getText(`${url}?${new URLSearchParams({ ...options.query, locationNum: num, locationName: name, dtdate: `${m}/${d}/${y}`, mealName: meal })}`))) box.add(mealOf(meal), i);
    if (!box.empty) out.push(box.h);
  }
  return out;
}
