// UCLA Dining's "menus at a glance" page: today's menus for every residential restaurant.
import { parse as dom } from 'node-html-parser';
import { dish, hall } from '../shared.js';
export const about = 'UCLA Dining menus at a glance', todayOnly = true;
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
export function parse(html, date) {
  const halls = new Map, [y, m, d] = date.split('-').map(Number), day = `${MONTHS[m - 1]} ${d}, ${y}`, root = dom(html);
  for (const [id, meal] of [['breakfastmenu', 'breakfast'], ['lunchmenu', 'lunch'], ['dinnermenu', 'dinner']]) {
    const box = root.querySelector('#' + id); if (!box || !box.querySelector('h2')?.text.toUpperCase().includes(day)) continue;
    for (const col of box.querySelectorAll('.at-a-glance-menu__dining-location')) {
      const name = col.querySelector('h3')?.text; if (!name) continue; if (!halls.has(name)) halls.set(name, hall(name));
      for (const s of col.querySelectorAll('.at-a-glance-menu__meal-station')) { const station = s.querySelector('h4')?.text; if (/theme of the day/i.test(station)) continue; for (const li of s.querySelectorAll('li')) halls.get(name).add(meal, dish({ name: li.querySelector('a')?.innerHTML, station, marks: li.querySelectorAll('img').map(i => i.getAttribute('title') || ''), tagged: true, marked: true })); }
    }
  }
  return [...halls.values()].filter(h => !h.empty).map(x => x.h);
}
export const read = async ({ url, date, http }) => parse(await http.getText(url), date);
