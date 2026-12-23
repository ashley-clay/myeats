// Cal Dining posts today's menus for every hall on one page. It only shows today.
import { parse as dom } from 'node-html-parser';
import { dish, hall, mealOf, minutes, plain } from '../shared.js';
export const about = 'Cal Dining menu page', todayOnly = true;
export function parse(html, date) {
  const out = [];
  for (const li of dom(html).querySelectorAll('li.location-name')) {
    if (!li.classNames.includes(date.replace(/-/g, ''))) continue;
    const box = hall(li.querySelector('.cafe-title')?.innerHTML), times = li.querySelectorAll('.times span').map(s => plain(s.innerHTML).split(/\s-\s/).map(minutes));
    const periods = li.querySelectorAll('.preiod-name'); // the site's own spelling
    periods.forEach((p, i) => {
      const label = plain(p.querySelector('span')?.innerHTML).replace(/^.*?-\s*/, ''), meal = mealOf(label); if (!meal) return;
      if (times.length === periods.length) box.open(label, ...times[i]);
      for (const c of p.querySelectorAll('.cat-name')) { const station = c.querySelector('span')?.innerHTML; for (const r of c.querySelectorAll('li.recip')) box.add(meal, dish({ name: r.querySelector('span')?.innerHTML, station, marks: r.querySelectorAll('.allg-tooltip').map(t => t.text), tagged: true, marked: true })); }
    });
    if (!box.empty) out.push(box.h);
  }
  return out;
}
export const read = async ({ url, date, http }) => parse(await http.getText(url), date);
