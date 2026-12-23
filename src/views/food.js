// My Food: what you ate, the week ahead, favorites and the campus passport. No streaks, no pressure.
import { S, MEALS, mealName, school, sid, logDays, allLogs, sum, favs, ratings, taste, teach } from '../state.js';
import { esc, ic, art, num, fmt, btn, seg, empty, note } from '../ui.js';
import { kcal, dayCard } from './plate.js';
import { store } from '../core/store.js';
import { addDays, shortDay, dayKey, clock, minutesIn } from '../core/dates.js';
import { weekInsights, passport, compareHalls } from '../../recommendations/insights.js';
import { topTastes } from '../../recommendations/taste.js';
import { modelOf } from '../scene/food3d.js';
import { loadMenu } from '../data/feed.js';

export const M = { tab: 'log', week: {} };
export function foodView() {
  return `<div class="topline"><div><h1>My food</h1><h2 class="vh">Details</h2><p>Saved on this device only</p></div>${seg('mtab', [['log', 'Eaten'], ['plan', 'Week'], ['saved', 'Saved'], ['passport', 'Passport']], M.tab, 'My food views')}</div>${{ log: logTab, plan: planTab, saved: savedTab, passport: passTab }[M.tab]()}`;
}
export const row = (i, x, day) => `<li>${art(i.kind, 'sm')}<div><b>${esc(i.name)}${i.n > 1 ? ' x' + i.n : ''}</b><small>${[mealName(i.meal), kcal(i)].filter(Boolean).map(esc).join(' · ')}</small></div><button type="button" class="ib" data-act="editlog" data-x="${x}" data-day="${day}" aria-label="Edit ${esc(i.name)}">${ic('pencil')}</button><button type="button" class="ib" data-act="unlog" data-x="${x}" data-day="${day}" aria-label="Remove ${esc(i.name)}">${ic('x')}</button></li>`;
function logTab() {
  const past = logDays(14).slice(0, -1).reverse().filter(d => d.items.length), said = weekInsights(logDays(7));
  return `<div class="cols"><section class="card"><div class="ch"><h3>Eaten today</h3>${btn('log', 'Add food', { icon: 'plus', cls: 'quiet sm' })}</div>${S.log.length ? `<ul class="rows">${S.log.map((i, x) => row(i, x, S.day)).join('')}</ul>` : '<p class="mute">Nothing yet. Tap “I ate this” under a plate, or add a food yourself.</p>'}</section>
  <section class="card day" aria-label="Your day">${dayCard()}</section><section class="card"><h3>This week</h3>${week()}</section>
  ${said.length ? `<section class="card"><h3>What your week looked like</h3><ul class="say">${said.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
  ${past.length ? `<section class="card"><h3>Earlier</h3>${past.map(d => `<details><summary>${shortDay(d.day)}, ${d.items.length} food${d.items.length > 1 ? 's' : ''}</summary><ul class="rows">${d.items.map((i, x) => row(i, x, d.day)).join('')}</ul></details>`).join('')}</section>` : ''}</div>`;
}
function week() {
  const d = logDays(7).map(x => ({ n: shortDay(x.day), v: S.P.numbers ? sum(x.items).cal : new Set(x.items.map(i => i.meal)).size, now: x.day === S.day }));
  if (!d.some(x => x.v)) return '<p class="mute">Your last seven days will show here once you log something.</p>';
  const goal = S.P.numbers ? S.P.cal : 3, max = Math.max(goal * 1.15, ...d.map(x => x.v));
  return `<div class="week" role="img" aria-label="${d.map(x => x.n + ' ' + fmt(x.v)).join(', ')}"><em style="bottom:calc(26px + (100% - 48px) * ${goal / max})"><span>${S.P.numbers ? 'Goal' : '3 meals'}</span></em>${d.map(x => `<div class="${x.now ? 'now' : ''}"><small>${x.v ? fmt(x.v) : ''}</small><i style="height:calc((100% - 48px) * ${x.v / max})"></i><span>${x.n}</span></div>`).join('')}</div>`;
}

/* ---------- the week ahead ---------- */
export const plan = () => store.get(`u.${sid()}.plan`, {});
export const days = () => [...Array(7)].map((_, i) => addDays(S.day, i));
export async function loadWeek(redraw) {
  const have = S.status?.universities?.[sid()]?.dining?.days || [], id = sid();
  for (const d of days()) if (!(d in M.week) && have.includes(d)) { M.week[d] = null; loadMenu(id, d).then(m => { if (id === sid() && m) { M.week[d] = m; redraw(); } }).catch(() => {}); }
}
const WINDOW = { breakfast: [420, 630], lunch: [660, 870], dinner: [1020, 1230] }, mins = s => { const [h, m] = s.split(':'); return h * 60 + +m; };
export const classIn = (day, meal) => S.P.classes.find(c => c.days.includes(shortDay(day)) && mins(c.start) < WINDOW[meal][1] - 30 && mins(c.end) > WINDOW[meal][0] + 30);
export const eventIn = (day, meal) => (S.events || []).find(e => { if (e.end < Date.now() || dayKey(new Date(e.start), school().timezone) !== day) return false; const m = minutesIn(school().timezone, new Date(e.start)); return m >= WINDOW[meal][0] - 30 && m < WINDOW[meal][1]; });
const menuFor = d => d === S.day ? S.menu : M.week[d];
export const bestHall = (d, m) => compareHalls(menuFor(d)?.halls || [], m, S.P, taste())[0];
function planTab() {
  const p = plan();
  return `<p class="lead">Your picks, posted menus and food events in one place. A posted menu is what the school plans to serve, not a promise.</p><div class="acts pa">${btn('fillweek', 'Fill my week', { icon: 'refresh-cw', cls: 'go' })}${btn('classes', 'My class times', { icon: 'calendar-plus' })}</div>
  <div class="wk">${days().map((d, n) => `<section class="card wd"><h3>${n ? shortDay(d) : 'Today'}</h3>${MEALS.map(([m, name]) => { const c = p[d + m], cls = classIn(d, m), ev = eventIn(d, m), h = bestHall(d, m);
    return `<button type="button" class="cell ${c ? 'set ' + c.type : ''}" data-act="cell" data-day="${d}" data-meal="${m}"><small>${name}</small><b>${esc(c ? c.text : h ? h.name : 'Nothing planned')}</b><em>${c ? { hall: h ? 'Your pick' : 'Your pick, no menu posted yet', event: 'Food event', own: 'Your plan' }[c.type] : h ? 'Posted menu' : 'No menu posted yet'}</em>${ev && c?.type !== 'event' ? '<i class="dot">Food event</i>' : ''}${cls ? `<i class="dot k">${esc(cls.name || 'Class')} ${cls.start}</i>` : ''}</button>`; }).join('')}</section>`).join('')}</div>`;
}

/* ---------- saved ---------- */
export const savedPlates = () => store.get('saved', []);
function savedTab() {
  const f = favs(), s = savedPlates(), t = topTastes(taste()), r = Object.entries(ratings()).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return `<div class="cols"><section class="card"><h3>Favorite foods</h3>${f.length ? `<ul class="rows">${f.map(i => `<li>${art(i.kind, 'sm')}<div><b>${esc(i.name)}</b><small>${today(i.name)}</small></div><button type="button" class="ib on" data-act="unfav" data-name="${esc(i.name)}" aria-label="Remove ${esc(i.name)} from favorites">${ic('heart')}</button></li>`).join('')}</ul>${btn('sharetaste', 'Compare with a friend', { icon: 'users' })}` : '<p class="mute">Tap a food, then the heart. myEats tells you when it’s being served.</p>'}</section>
  <section class="card"><h3>Saved plates</h3>${s.length ? `<ul class="rows">${s.map((p, x) => `<li><div class="mini">${p.items.slice(0, 3).map(i => art(i.kind, 'xs')).join('')}</div><div><b>${esc(p.items[0]?.name || 'Plate')}${p.items.length > 1 ? ` and ${p.items.length - 1} more` : ''}</b><small>${esc(p.hall)}, ${mealName(p.meal).toLowerCase()}</small></div><button type="button" class="ib" data-act="useplate" data-x="${x}" aria-label="Put this plate on today">${ic('utensils')}</button><button type="button" class="ib" data-act="dropplate" data-x="${x}" aria-label="Delete this plate">${ic('x')}</button></li>`).join('')}</ul>` : '<p class="mute">Save a plate from My Plate to keep it here.</p>'}</section>
  <section class="card"><h3>What myEats has learned</h3>${t.length ? `<p>You seem to like ${esc(t.join(', '))}.</p><p class="mute">It learns from your hearts, ratings, swaps and what you eat, right here on your device.</p>${btn('forget', 'Forget what you learned', { cls: 'quiet sm' })}` : '<p class="mute">Rate foods, swap what you don’t want and log what you eat. Your plates get better as you go.</p>'}</section>
  ${r.length ? `<section class="card"><h3>Your ratings</h3><ul class="rows plain">${r.map(([n, v]) => `<li><div><b class="cap">${esc(n)}</b></div><span>${v} of 5</span></li>`).join('')}</ul></section>` : ''}</div>`;
}
const today = name => { for (const h of S.menu?.halls || []) for (const [m] of MEALS) if ((h.meals[m] || []).some(i => i.name.toLowerCase() === name.toLowerCase())) return `Today at ${esc(h.name)}, ${m}`; return 'Not on today’s menu'; };

/* ---------- passport ---------- */
export const myPassport = () => passport({ log: allLogs(), visits: store.get('visits', []), ratings: ratings(), shared: store.get('shared', 0) });
export const stampGrid = l => `<ul class="stamps">${l.map(s => `<li class="${s.got ? 'got' : ''}"><div>${ic(s.got ? 'check' : 'utensils')}</div><b>${esc(s.name)}</b><small>${s.got ? 'Stamped' : `${esc(s.hint)}${s.have != null && s.need > 1 ? `. ${s.have} of ${s.need}` : ''}`}</small></li>`).join('')}</ul>`;
function passTab() { const l = myPassport(), n = l.filter(s => s.got).length; return `<section class="card pass"><div class="ch"><div><h3>${esc(school().short)} food passport</h3><p class="mute">${n} of ${l.length} stamps. They never expire and nobody is counting days.</p></div>${n ? btn('sharepass', 'Share', { icon: 'share-2', cls: 'quiet sm' }) : ''}</div>${stampGrid(l)}</section>`; }
