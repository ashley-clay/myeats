// Campus: every dining hall, a side-by-side comparison and a food map.
import Fuse from 'fuse.js';
import { S, MEALS, school, halls, ratings, taste, isFav } from '../state.js';
import { esc, ic, art, num, btn, seg, chips, empty, safeUrl, attrs } from '../ui.js';
import { menuNote, kcal } from './plate.js';
import { fill } from '../../recommendations/kinds.js';
import { whyNot } from '../../recommendations/rules.js';
import { compareHalls } from '../../recommendations/insights.js';
import { minutesIn, ago } from '../core/dates.js';
import { directions, miles, walk } from '../core/geo.js';
import { origin } from './discover.js';

export const C = { tab: 'halls', hall: null, meal: '', q: '', only: false, sort: 'match', types: ['hall', 'restaurant', 'cafe', 'truck', 'event', 'report'], find: '' };
export const TYPES = [['hall', 'Dining halls'], ['restaurant', 'Restaurants'], ['cafe', 'Coffee'], ['truck', 'Food trucks'], ['event', 'Food events'], ['report', 'Student finds']];

export const hallSpot = h => h.lat != null ? h : (S.places || []).find(p => { const a = p.name.toLowerCase(), b = h.name.toLowerCase().replace(/\s*(dining (hall|commons|center)|commons)$/, ''); return b.length > 3 && (a.includes(b) || a.length > 5 && b.includes(a)); }) || null;
const t12 = m => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
/* Open or closed is only said when the school publishes hours for today. */
export function openState(h) {
  if (!h.hours?.length) return { text: 'Hours not posted here', known: false };
  const now = minutesIn(school().timezone), on = h.hours.find(x => now >= x.start && now < x.end), next = h.hours.filter(x => x.start > now).sort((a, b) => a.start - b.start)[0];
  return on ? { open: true, known: true, text: `Open until ${t12(on.end)}` } : { open: false, known: true, text: next ? `Opens at ${t12(next.start)}` : 'Closed for today' };
}

export function campusView() {
  const body = { halls: hallsTab, compare: compareTab, map: mapTab }[C.tab]();
  return `<div class="topline"><div><h1>Campus</h1><h2 class="vh">Details</h2><p>${esc(school().name)}</p></div>${seg('ctab', [['halls', 'Halls'], ['compare', 'Compare'], ['map', 'Map']], C.tab, 'Campus views')}</div>${body}`;
}
function hallsTab() {
  const H = halls(); if (C.hall != null && H[C.hall]) return hallPage(H[C.hall]);
  if (!H.length) { const l = (S.places || []).filter(p => p.type === 'hall'); return `${menuNote()}${l.length ? `<div class="cards">${l.map(placeCard).join('')}</div>` : empty('shallow-pan-of-food', 'No menu loaded yet', 'Paste today’s menu from your dining page and myEats builds your plates from it.', btn('paste', 'Paste today’s menu', { cls: 'go' }))}`; }
  return `${menuNote()}<div class="cards">${H.map((h, i) => { const o = openState(h), all = MEALS.filter(([k]) => (h.meals[k] || []).length), n = new Set(all.flatMap(([k]) => h.meals[k].map(x => x.name))).size, p = hallSpot(h), from = origin();
    return `<button type="button" class="card hall" data-act="hall" data-x="${i}"><h3>${esc(h.name)}</h3><p class="${o.known ? (o.open ? 'opn' : 'cls') : 'mute'}">${o.text}</p><p class="mute">${n} dishes. ${all.map(m => m[1]).join(', ')}${p && from ? `. ${walk(miles(from, p))}` : ''}</p></button>`; }).join('')}</div>${sourceLine()}`;
}
const placeCard = p => `<div class="card hall"><h3>${esc(p.name)}</h3><p class="mute">${esc(p.hours || 'Hours not listed')}</p><a class="lnk" href="${esc(directions(p))}" target="_blank" rel="noopener">${ic('navigation')}Walk there</a></div>`;
const sourceLine = () => S.menu?.source ? `<p class="mute src">Menus from <a href="${safeUrl(S.menu.source.url)}" target="_blank" rel="noopener">${esc(S.menu.source.name)}</a>${S.menu.fetchedAt ? `, read ${ago(Date.parse(S.menu.fetchedAt))}` : ''}. A posted menu can change, so check the sign in the hall.</p>` : '';

function hallPage(h) {
  const o = openState(h), p = hallSpot(h), first = MEALS.map(m => m[0]).find(k => (h.meals[k] || []).length); if (!(h.meals[C.meal] || []).length) C.meal = first;
  return `<button type="button" class="lnk back" data-act="hall" data-x="">${ic('chevron-left')}All halls</button><div class="hh"><div><h2>${esc(h.name)}</h2><p class="${o.known ? (o.open ? 'opn' : 'cls') : 'mute'}">${o.text}${h.hours?.length ? `. ${h.hours.map(x => `${esc(x.name ? x.name + ' ' : '')}${t12(x.start)} to ${t12(x.end)}`).join(', ')}` : ''}</p></div><div class="acts"><a class="btn quiet" href="${esc(directions(p || { query: `${h.name}, ${school().name}` }))}" target="_blank" rel="noopener">${ic('navigation')}Walk there</a>${btn('meet', 'Eat here together', { icon: 'users', data: { hall: h.name } })}</div></div>
  <div class="tools box">${seg('cmeal', MEALS.map(([k, n]) => [k, n, !(h.meals[k] || []).length]), C.meal, 'Meal')}<label class="search">${ic('search')}<input id="q" type="search" placeholder="Search this menu" value="${esc(C.q)}" aria-label="Search this menu" autocomplete="off"></label><label class="check"><input type="checkbox" id="only" ${C.only ? 'checked' : ''}><span></span>Only what fits me</label></div><div id="list" class="box">${menuList()}</div>${sourceLine()}`;
}
export function menuList() {
  const h = halls()[C.hall]; if (!h) return '';
  let l = (h.meals[C.meal] || []).map((i, x) => ({ ...fill(i), x }));
  if (C.q.trim()) l = new Fuse(l, { keys: ['name', 'station'], threshold: .34, ignoreLocation: true }).search(C.q.trim()).map(r => r.item);
  l = l.map(i => ({ ...i, no: whyNot(i, S.P) })).filter(i => !C.only || !i.no);
  if (!l.length) return `<div class="empty"><h3>${C.q ? 'No match' : 'Nothing here'}</h3><p>${C.q ? 'Try a shorter word.' : C.only ? 'Turn off “Only what fits me” to see the whole menu.' : 'This hall has no menu for this meal today.'}</p></div>`;
  const g = new Map; for (const i of l) { const s = i.station || 'On the menu'; g.has(s) || g.set(s, []); g.get(s).push(i); }
  return [...g].map(([s, v]) => `<section class="st"><h3>${esc(s)}</h3><ul class="rows two">${v.map(i => `<li class="${i.no ? 'off' : ''}"><button type="button" class="rowb" data-act="menuitem" data-x="${i.x}">${art(i.kind, 'sm')}<div><b>${esc(i.name)}${isFav(i.name) ? ` <span class="hrt">${ic('heart')}</span>` : ''}</b><small>${[kcal(i), ...(i.tags || []).slice(0, 2)].filter(Boolean).map(esc).join(' · ')}</small>${i.no ? `<small class="no">${esc(i.no)}</small>` : ''}</div></button><button type="button" class="ib add" data-act="puton" data-x="${i.x}" aria-label="Put ${esc(i.name)} on your ${C.meal} plate">${ic('plus')}</button></li>`).join('')}</ul></section>`).join('');
}

const SORTS = [['match', 'Best for me'], ['vegetarian', 'Most vegetarian'], ['protein', 'Most protein'], ['dishes', 'Biggest menu']];
function compareTab() {
  if (!halls().length) return menuNote();
  const m = C.meal || S.meal, v = r => C.sort === 'protein' ? r.protein?.pro || 0 : r[C.sort] || 0, l = compareHalls(halls(), m, S.P, taste(), ratings()).sort((a, b) => v(b) - v(a));
  return `<div class="tools">${seg('cmeal', MEALS.map(([k, n]) => [k, n]), m, 'Meal')}</div>${chips('csort', SORTS, C.sort, 'Sort by')}
  ${l.length ? `<div class="cards">${l.map((r, i) => `<article class="card cmp"><h3>${esc(r.name)}</h3>${i ? '' : `<p class="top">${SORTS.find(s => s[0] === C.sort)[1]}</p>`}<dl><div><dt>You can eat</dt><dd>${r.fits} of ${r.dishes}</dd></div><div><dt>Mains</dt><dd>${r.mains}</dd></div><div><dt>Marked vegetarian</dt><dd>${r.vegetarian ?? 'Not marked'}</dd></div><div><dt>Most protein</dt><dd>${r.protein ? `${esc(r.protein.name)}${S.P.numbers ? `, ${num(r.protein.pro)}g` : ''}` : 'Not listed'}</dd></div><div><dt>Your ratings</dt><dd>${r.yours ? `${r.yours.toFixed(1)} of 5` : 'None yet'}</dd></div></dl></article>`).join('')}</div>` : empty('pot-of-food', 'Nothing to compare', 'No hall posted a menu for this meal.')}`;
}
function mapTab() {
  return `${chips('ctype', TYPES, C.types, 'Show on the map')}<div class="tools"><label class="search">${ic('search')}<input id="mapq" type="search" placeholder="Find a place" value="${esc(C.find)}" aria-label="Find a place on the map" autocomplete="off"></label>${btn('locate', S.here ? 'Location on' : 'Use my location', { icon: 'locate-fixed', off: !!S.here })}</div>
  <div id="map" role="application" aria-label="Campus food map"></div><div id="mapside"></div><p class="mute src">Map and places by <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. Missing a spot? Anyone can add it there.</p>`;
}
