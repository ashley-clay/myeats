// My Plate: one 3D plate per meal, built from today's real menu.
import { S, MEALS, mealName, school, halls, onPlate, items, eaten, sum, freeSlot, taste, isFav } from '../state.js';
import { esc, ic, art, num, fmt, note, btn, safeUrl } from '../ui.js';
import { whyThis } from '../../recommendations/plate.js';
import { fill } from '../../recommendations/kinds.js';
import { whyNot } from '../../recommendations/rules.js';
import { compareHalls } from '../../recommendations/insights.js';
import { longDay, dayWord, clock } from '../core/dates.js';
import { live } from '../data/universities.js';

const ORB = { breakfast: 'cooking', lunch: 'tangerine', dinner: 'hamburger' };
export const kcal = i => S.P.numbers ? `${i.est ? 'about ' : ''}${num(i.cal) * (i.n || 1)} cal${num(i.pro) ? ` · ${num(i.pro) * (i.n || 1)}g protein` : ''}` : '';

export function plateView() {
  const meals = MEALS.filter(m => S.P.meals.includes(m[0]));
  return `<div class="today"><section class="scene" id="scene" tabindex="0" aria-label="Your ${S.meal} plate in 3D. Swipe or use the arrow keys to change meals."><div class="flat" aria-hidden="true"></div><div class="tt"><p>${longDay(S.day)}</p><h1 id="mt">${mealName(S.meal)}</h1></div></section>
  <div class="orbs" role="group" aria-label="Meal">${(meals.length ? meals : MEALS).map(([k, n]) => `<button type="button" data-act="meal" data-k="${k}" aria-pressed="${k === S.meal}">${art(ORB[k])}<span>${n}</span></button>`).join('')}</div>
  <section class="panel" id="plate" aria-label="Your plate">${platePanel()}</section></div>
  <div class="under" id="under">${underPlate()}</div>`;
}

export function menuNote() {
  const u = school(), ask = btn('menuhelp', 'Add today’s menu', { cls: 'sm' });
  if (S.menuState === 'loading') return `<div class="note"><span class="spin"></span><p>Reading today’s menus</p></div>`;
  if (S.menu?.pasted) return note('<b>Your own menu.</b> Built from the text you pasted.', btn('menuhelp', 'Change it', { cls: 'sm' }));
  if (S.menu?.offline) return note('You’re offline. This is the last menu saved on this device.');
  if (halls().length) return '';
  if (S.menuState === 'error') return note('Couldn’t reach the menus. Check your connection.', btn('reload', 'Try again', { cls: 'sm' }));
  if (!live(u.dining)) return note(u.dining.status === 'awaiting-authorization' ? `${esc(u.short)}’s menu system asks apps to stay out until the school says yes. Paste today’s menu and you’re set.` : `${esc(u.short)}’s menus aren’t connected yet. Paste today’s menu and you’re set.`, ask);
  const next = (S.status?.universities?.[u.id]?.dining?.days || []).find(d => d > S.day);
  return note(`No menu is posted for ${esc(u.short)} today. The dining halls may be closed.${next ? ` The next posted menu is for ${longDay(next)}.` : ''}`, ask);
}
const problem = k => halls().length && !halls().some(h => (h.meals[k] || []).length) ? `No ${k} menu posted today` : halls().length && !items(k).length && !S.plates[k]?.touched ? 'Nothing here fits your food rules' : '';

export function platePanel() {
  const k = S.meal, l = onPlate(k), list = l.map(x => x[1]), t = sum(list), done = eaten(k), slot = freeSlot(k), est = list.some(i => i.est), bad = problem(k);
  const hall = halls().find(h => h.name === S.plates[k]?.hall), extras = [...new Set((hall?.meals[k] || []).map(fill).filter(i => i.role === 'extra' && !whyNot(i, S.P)).map(i => i.name))].slice(0, 4);
  const plate = `<div class="ph"><div><h2>${l.length ? esc(S.plates[k].hall) : esc(bad || 'Build your own plate')}</h2><p>${done ? 'Eaten and logged' : l.length ? esc(S.plates[k].touched ? 'Your own mix' : whyThis(list, S.P, taste())) : 'Add a food to get started'}</p></div>${S.P.numbers && l.length ? `<p class="tcal"><b>${est ? '~' : ''}${fmt(t.cal)}</b><span>calories</span></p>` : ''}</div>
  <ul class="rows pl">${l.map(([s, i]) => `<li><button type="button" class="rowb" data-act="food" data-meal="${k}" data-slot="${s}">${art(i.kind, 'sm')}<div><b class="nm">${esc(i.name)}${i.n > 1 ? ` x${i.n}` : ''}${isFav(i.name) ? ` <span class="hrt">${ic('heart')}</span>` : ''}</b><small>${esc(kcal(i) || i.station || '')}</small></div>${ic('chevron-right')}</button></li>`).join('')}${!done && slot ? `<li><button type="button" class="rowb blank" data-act="add" data-meal="${k}" data-slot="${slot}"><span class="art sm pls">${ic('plus')}</span><div><b>Add something</b></div></button></li>` : ''}</ul>
  ${extras.length && l.length ? `<p class="mute ex">Also out today: ${esc(extras.join(', '))}</p>` : ''}
  <div class="acts">${done ? btn('uneat', 'Put it back') : `<button type="button" class="goo" data-act="eat" ${l.length ? '' : 'disabled'}><span>I ate this</span></button>${btn('swap', 'Another plate', { icon: 'refresh-cw', off: !halls().length || !!bad })}`}
  ${l.length ? `<button type="button" class="btn quiet sq" data-act="saveplate" aria-label="Save this plate">${ic('bookmark')}</button><button type="button" class="btn quiet sq" data-act="shareplate" aria-label="Share this plate">${ic('share-2')}</button>` : ''}${l.length && !done ? `<button type="button" class="lnk" data-act="clearplate">Start with an empty plate</button>` : ''}</div>`;
  const n = menuNote(); return halls().length ? plate + n : n + plate;
}

/* The rest of the five questions, answered under the plate. */
export function underPlate() {
  const now = Date.now(), next = (S.events || []).filter(e => e.end > now)[0], best = compareHalls(halls(), S.meal, S.P, taste()).slice(0, 3);
  const loved = halls().flatMap(h => MEALS.flatMap(([m, n]) => (h.meals[m] || []).filter(i => isFav(i.name)).map(i => ({ name: i.name, hall: h.name, meal: n }))))[0];
  return `<section class="card day" aria-label="Your day">${dayCard()}</section>
  ${loved ? `<section class="card"><h3>One of your favorites is out</h3><p><b>${esc(loved.name)}</b> is at ${esc(loved.hall)} for ${loved.meal.toLowerCase()}.</p></section>` : ''}
  ${best.length > 1 ? `<section class="card"><div class="ch"><h3>Where to eat</h3>${btn('compare', 'Compare', { cls: 'quiet sm' })}</div><ul class="rows plain">${best.map(h => `<li><div><b>${esc(h.name)}</b><small>${h.fits} dish${h.fits === 1 ? '' : 'es'} you can eat${h.protein && S.P.numbers ? `, up to ${h.protein.pro}g protein` : ''}</small></div></li>`).join('')}</ul></section>` : ''}
  <section class="card"><div class="ch"><h3>Food around campus</h3>${btn('go', 'See all', { cls: 'quiet sm', data: { k: 'discover' } })}</div>${next ? `<p><b>${esc(next.title)}</b></p><p class="mute">${dayWord(next.start, school().timezone)}, ${clock(next.start, school().timezone)}${next.place ? ` at ${esc(next.place)}` : ''}</p>` : `<p class="mute">${S.eventState === 'loading' ? 'Checking campus events' : live(school().events) ? 'No upcoming event mentions food right now.' : `${esc(school().short)}’s events aren’t connected yet. You can still add food you spot.`}</p>`}</section>`;
}
export function dayCard() {
  const s = sum(S.log), done = MEALS.filter(m => eaten(m[0])).length, C = 2 * Math.PI * 52, on = S.P.numbers ? Math.min(1, s.cal / S.P.cal) : done / 3;
  const ring = `<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="on" cx="60" cy="60" r="52" stroke-dasharray="${on * C} ${C}" transform="rotate(-90 60 60)"/></svg><div>${S.P.numbers ? `<number-flow id="nf" data-v="${Math.round(s.cal)}"></number-flow><small>of ${fmt(S.P.cal)} cal</small>` : `<b>${done}</b><small>of 3 meals</small>`}</div></div>`;
  if (!S.P.numbers) return `${ring}<div><h3>Your day</h3><p class="mute">Numbers are hidden. You can turn them back on in Settings.</p></div>`;
  const rows = [['Protein', s.pro, S.P.pro], ['Carbs', s.carb, Math.round(S.P.cal * .48 / 4)], ['Fat', s.fat, Math.round(S.P.cal * .3 / 9)]];
  return `${ring}<div class="macros">${rows.map(([n, v, g]) => `<div><span>${n}</span><b>${Math.round(v)}<small> / ${g}g</small></b><i><u style="width:${Math.min(100, v / g * 100)}%"></u></i></div>`).join('')}</div>`;
}
