// UC Santa Barbara's dining commons, one page for each day.
import { parse as dom } from 'node-html-parser';
import { decode, dish, hall, mealOf, minutes, plain } from '../shared.js';
export const about = 'UCSB dining commons daily menus';
export function parse(html, names) {
  const root = dom(html), out = [];
  for (const [code, name] of names) {
    const body = root.querySelector(`#${code}-body`); if (!body) continue; const box = hall(name);
    for (const p of body.querySelectorAll('.panel')) {
      const label = plain(p.querySelector('h5')?.childNodes[0]?.rawText), meal = mealOf(label), t = plain(p.querySelector('small')?.innerHTML).split(/\s-\s/); if (!meal) continue; if (t.length === 2) box.open(label, ...t.map(minutes));
      for (const dl of p.querySelectorAll('dl')) for (const dd of dl.querySelectorAll('dd')) { const s = decode(dd.text), mark = (s.match(/\((v|vgn|w\/nuts)\)/gi) || []).join(' ').toLowerCase(); box.add(meal, dish({ name: s.replace(/\s*\((v|vgn|w\/nuts)\)/gi, ''), station: dl.querySelector('dt')?.innerHTML, marks: [mark.includes('(vgn)') ? 'vegan' : mark.includes('(v)') ? 'vegetarian' : '', mark.includes('w/nuts') ? 'tree nuts' : ''], tagged: true })); }
    }
    if (!box.empty) out.push(box.h);
  }
  return out;
}
export const read = async ({ url, options, date, http }) => parse(await http.getText(`${url}?d=${date}`), options.halls);
