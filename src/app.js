// myEats starts here: it draws the five screens, loads the picked school's data and answers every tap.
import { animate, stagger, spring } from 'motion';
import 'number-flow';
import confetti from 'canvas-confetti';
import Splitting from 'splitting';
import { DragGesture } from '@use-gesture/vanilla';
import { tinykeys } from 'tinykeys';
import VanillaTilt from 'vanilla-tilt';
import { createEvent } from 'ics';
import * as stage from './scene/stage.js';
import * as goo from './scene/goo.js';
import { store, tidy } from './core/store.js';
import { dayKey, addDays } from './core/dates.js';
import { locate } from './core/geo.js';
import { makeLink, readLink } from './core/links.js';
import { S, MEALS, mealName, school, sid, tz, setSchool, startDay, saveProfile, resetProfile, halls, autoPlate, fillPlates, savePlates, onPlate, items, put, eaten, saveLog, sum, favs, isFav, toggleFav, rate, ratings, teach } from './state.js';
import { LESSON } from '../recommendations/taste.js';
import { fill } from '../recommendations/kinds.js';
import { SLOTS } from '../recommendations/plate.js';
import { loadMenu, loadEvents, loadPlaces, loadStatus } from './data/feed.js';
import { loadReports, postLink, KINDS } from './data/reports.js';
import { live } from './data/universities.js';
import { $, $$, esc, ic, art, num, fmt, calm, toast, openSheet, closeSheet, sheet, wireSheet, shareText, download, btn } from './ui.js';
import { plateView, platePanel, underPlate } from './views/plate.js';
import { discoverView, eventList, reportList, F, spots } from './views/discover.js';
import { campusView, menuList, C } from './views/campus.js';
import { foodView, M, loadWeek, plan, days, bestHall, eventIn, savedPlates, myPassport } from './views/food.js';
import { settingsView, installer } from './views/settings.js';
import * as sheets from './views/sheets.js';
import { welcome, choose, unpick, toSchools, scrolled, leave, W } from './views/welcome.js';
import { openShared, got } from './views/shared.js';
import * as alerts from './alerts.js';

const VIEWS = { plate: plateView, discover: discoverView, campus: campusView, food: foodView, settings: settingsView };
const NAV = [['plate', 'My Plate', 'utensils'], ['discover', 'Discover', 'ticket'], ['campus', 'Campus', 'map-pin'], ['food', 'My Food', 'book-open'], ['settings', 'Settings', 'settings-2']];
let view = 'plate', shown = '', swipe = null, lastCal = 0, mapView = null;

/* ---------- look ---------- */
function look() {
  const r = document.documentElement, [R, G, B] = [1, 3, 5].map(i => parseInt(S.P.color.slice(i, i + 2), 16) / 255).map(v => v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), L = .2126 * R + .7152 * G + .0722 * B;
  r.style.setProperty('--tray', S.P.color); r.style.setProperty('--on', L > .3 ? '#15181c' : '#fff'); r.style.setProperty('--mix', L > .4 ? '48%' : L > .22 ? '64%' : '84%'); stage.rimColor(S.P.color);
}
const MARK = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 21C3 10.500 10.500 4 20 4s17 6.500 17 17c0 2-1.500 3-3.500 3h-27C4.500 24 3 23 3 21Z" fill="#e89a3c"/><path d="M5 27h30c1.500 0 2 1 2 2 0 4.500-4 7-8 7H11c-4 0-8-2.500-8-7 0-1 .5-2 2-2Z" fill="#d9281a"/><g fill="#fff3d6"><ellipse cx="13" cy="13" rx="2.200" ry="1.300" transform="rotate(-35 13 13)"/><ellipse cx="21" cy="9.500" rx="2.200" ry="1.300" transform="rotate(12 21 9.500)"/><ellipse cx="28" cy="15" rx="2.200" ry="1.300" transform="rotate(48 28 15)"/><ellipse cx="20" cy="17" rx="2.200" ry="1.300" transform="rotate(-10 20 17)"/></g></svg>';

/* ---------- drawing ---------- */
function draw() {
  if (!S.P.ready || !school()) { shown = 'hello'; return welcome(); }
  leave(); document.body.className = 'v-' + view; const y = scrollY, same = shown === view; stage.sky(0, view === 'plate'); swipe?.destroy(); swipe = null;
  $('#nav').innerHTML = NAV.map(([k, n, i]) => `<a href="#${k}" ${k === view ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></a>`).join(''); $('#nav').style.setProperty('--at', NAV.findIndex(n => n[0] === view));
  $('#school').innerHTML = `<i class="pn"></i><span>${esc(school().short)}</span>`; $('#school').hidden = false; $('#school').setAttribute('aria-label', `Change school. Now: ${school().name}`);
  $('#app').innerHTML = VIEWS[view](); shown = view; goo.attach(null);
  if (view === 'plate') { const el = $('#scene'); stage.mount(el, 'meal'); serve(); swipe = swiper(el); goo.attach($('#plate .goo:not(:disabled)')); } else stage.stop();
  if ($('#nf')) flow(); if ($('#map')) drawMap(); if (view === 'food' && M.tab === 'plan') loadWeek(() => view === 'food' && M.tab === 'plan' && draw());
  if (!calm.matches && matchMedia('(hover:hover)').matches) VanillaTilt.init($$('.under .card'), { max: 4, speed: 700, perspective: 1100, scale: 1.01, gyroscope: false });
  if (same) scrollTo(0, y); else { scrollTo(0, 0); if (!calm.matches) animate('#app>*:not(.today), .panel>*', { y: [26, 0], opacity: [0, 1] }, { delay: stagger(.05), duration: .5, ease: [.2, .8, .2, 1] }); }
}
function go(v) { view = VIEWS[v] ? v : 'plate'; if (location.hash.slice(1) !== view) history.replaceState(null, '', '#' + view); draw(); }
async function drawMap(focus) { mapView ||= await import('./views/map.js'); mapView.draw(focus); }
function flow() { const e = $('#nf'), v = +e.dataset.v; if (!e.update) { e.textContent = fmt(v); return; } e.update(lastCal); requestAnimationFrame(() => { e.update(v); lastCal = v; }); }
function serve(dir = 0) {
  const k = S.meal, l = onPlate(k);
  if (!stage.ok()) { const f = $('.flat'); if (f) f.innerHTML = l.map(([x, i]) => `<span class="f-${x}">${art(i.kind)}</span>`).join(''); return; }
  stage.meal(l.map(([slot, i]) => ({ slot, kind: i.kind })), dir, k + '|' + l.map(([x, i]) => x + i.kind).join()); eaten(k) ? stage.eat() : stage.uneat();
}
function swiper(el) {
  let moved = false;
  return new DragGesture(el, ({ movement: [mx], last, first, tap, xy: [x, y], velocity: [vx] }) => {
    if (first) moved = false;
    if (tap) { const h = stage.hit(x, y); if (h?.slot) { stage.pop(h.slot); setTimeout(() => sheets.foodSheet(S.meal, h.slot), 140); } return; }
    if (last && !moved && (Math.abs(mx) > 60 || vx > .4 && Math.abs(mx) > 24)) { moved = true; stepMeal(mx < 0 ? 1 : -1); }
  }, { filterTaps: true, axis: 'x', pointer: { touch: matchMedia('(pointer: coarse)').matches } });
}
const mealKeys = () => { const l = MEALS.map(m => m[0]).filter(k => S.P.meals.includes(k)); return l.length ? l : MEALS.map(m => m[0]); };
function stepMeal(d) { const l = mealKeys(), k = l[l.indexOf(S.meal) + d]; if (k) redraw(k, d); else stage.turn(d * -6); }
/* Refresh the plate without rebuilding the page, so the 3D scene keeps moving. */
function redraw(k = S.meal, dir = 0) {
  const from = S.meal; S.meal = k; if (view !== 'plate' || !$('#plate')) return draw(); if (k !== from) dir ||= 1;
  $$('.orbs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); const t = $('#mt');
  if (t.textContent !== mealName(k)) { t.textContent = mealName(k); if (!calm.matches) { Splitting({ target: t, by: 'chars' }); animate(t.querySelectorAll('.char'), { y: [50, 0], rotate: [18, 0], opacity: [0, 1] }, { delay: stagger(.028), type: spring, stiffness: 380, damping: 17 }); } }
  goo.attach(null); $('#plate').innerHTML = platePanel(); goo.attach($('#plate .goo:not(:disabled)')); if (dir && !calm.matches) animate('#plate .pl li', { x: [dir * 40, 0], opacity: [0, 1] }, { delay: stagger(.04), duration: .4, ease: [.2, .8, .2, 1] });
  serve(dir); $('#under').innerHTML = underPlate(); if ($('#nf')) flow();
}
const refresh = () => { if (!S.P.ready || sheet().open) return; if (view === 'plate') redraw(); else if (view === 'discover') { $('#ticks').innerHTML = eventList(); $('#reports').innerHTML = reportList(); } else if (view === 'campus' && $('#map')) drawMap(); else if (!document.activeElement?.matches('input,textarea,select')) draw(); };

/* ---------- loading: every answer is checked against the school that is picked right now ---------- */
async function loadSchool(force) {
  const id = sid(), u = school(); if (!u || !S.P.ready) return; const still = () => sid() === id;
  loadStatus().then(s => { S.status = s; if (view === 'settings' || !halls().length) refresh(); });
  const jobs = [];
  if (live(u.dining) && (force || !S.menu?.pasted)) {
    if (!halls().length) { S.menuState = 'loading'; refresh(); }
    jobs.push(loadMenu(id, S.day).then(m => { if (!still()) return; S.menuState = 'ready'; if (m) { S.menu = m; fillPlates(); } }).catch(() => { if (still()) S.menuState = halls().length ? 'ready' : 'error'; }).then(() => still() && refresh()));
  } else if (halls().length) fillPlates();
  if (live(u.events)) {
    if (!S.events) S.eventState = 'loading';
    jobs.push(loadEvents(id).then(d => { if (!still()) return; S.eventState = 'ready'; S.events = (d?.events || []).filter(e => e.end > Date.now()).sort((a, b) => a.start - b.start); }).catch(() => { if (still()) S.eventState = 'error'; }).then(() => still() && refresh()));
  }
  if (id !== 'other') { jobs.push(loadPlaces(id).then(d => { if (still()) { S.places = d?.places || []; if (view !== 'plate') refresh(); } }).catch(() => {})); if (S.P.reports) jobs.push(loadReports(id).then(l => { if (still()) { S.reports = l; if (l.length) refresh(); } }).catch(() => {})); }
  await Promise.all(jobs); if (still()) { alerts.check(t => toast(t)); alerts.background(); }
}
const pickSchool = (id, other) => { setSchool(id, other); M.week = {}; C.hall = null; saveProfile(); look(); go(view); loadSchool(); };

/* ---------- small helpers for the actions ---------- */
const logOf = day => day === S.day ? S.log : store.get('log.' + day, []), saveOf = (day, l) => { if (day === S.day) { S.log = l; saveLog(); } else store.set('log.' + day, l); };
const findEvent = id => id === 'shared' ? { title: got.type === 'meet' ? `Eat at ${got.hall}` : got.title, start: got.when, end: got.when + 36e5, place: got.type === 'meet' ? got.hall : got.place } : [...(S.events || []), ...spots()].find(e => e.id === id);
const link = (type, data) => makeLink(type, { u: sid(), ...(S.P.name ? { f: S.P.name } : {}), ...data });
const setCell = c => { const p = plan(); if (c.type) p[c.day + c.meal] = { type: c.type, text: c.text }; else delete p[c.day + c.meal]; for (const k of Object.keys(p)) if (k.slice(0, 10) < S.day) delete p[k]; store.set(`u.${sid()}.plan`, p); closeSheet(); draw(); };
const shared = () => store.set('shared', store.get('shared', 0) + 1);
const flip = (l, k) => l.includes(k) ? l.filter(x => x !== k) : [...l, k];
const flood = (el, then) => { const q = el.getBoundingClientRect(); goo.flood(q.left + q.width / 2, q.top + q.height / 2, then); };
const spot = r => store.set(`u.${sid()}.spots`, [...store.get(`u.${sid()}.spots`, []).filter(e => e.end > Date.now()), { id: 'm' + Date.now(), title: r.about || KINDS[r.kind], place: r.place, start: Date.now(), end: Date.now() + 216e5, free: '', kinds: [], mine: true }]);

/* ---------- actions: one entry for every data-act in the page ---------- */
const ACT = {
  close: closeSheet, go: d => { closeSheet(); go(d.k); }, meal: d => redraw(d.k),
  food: d => sheets.foodSheet(d.meal, d.slot), add: d => sheets.addSheet(d.meal, d.slot), log: () => sheets.addSheet(S.meal, ''), logmeal: d => sheets.addSheet(d.k, ''),
  eat() {
    const k = S.meal, n = S.log.length, l = items(k); if (!l.length) return; const hall = S.plates[k].hall;
    S.log.push(...l.map(i => ({ ...i, hall, meal: k, tray: true }))); saveLog(); for (const i of l) teach(i, LESSON.ate); redraw();
    if (mealKeys().every(eaten) && !calm.matches) confetti({ particleCount: 90, spread: 75, origin: { y: .7 }, colors: [S.P.color, '#ffc93c', '#2e9e5b', '#ffffff'], disableForReducedMotion: true });
    toast(mealName(k) + ' logged', () => { S.log.splice(n); saveLog(); redraw(); });
  },
  uneat() { S.log = S.log.filter(i => !(i.meal === S.meal && i.tray)); saveLog(); redraw(); },
  swap() { const now = onPlate(S.meal).map(([, i]) => i.name).sort().join('|'), seed = S.plates[S.meal]?.seed || 0; let p = null; for (let n = 1; n < 9; n++) { p = autoPlate(S.meal, seed + n); if (!p || Object.values(p.items).map(i => i.name).sort().join('|') !== now) break; } if (p) { S.plates[S.meal] = p; savePlates(); redraw(S.meal, 1); } },
  clearplate() { const k = S.meal, old = S.plates[k]; S.plates[k] = { hall: old.hall, items: {}, touched: true }; savePlates(); redraw(); toast('Your plate is empty', () => { S.plates[k] = old; savePlates(); redraw(); }); },
  saveplate() { const k = S.meal, p = { hall: S.plates[k].hall, meal: k, items: onPlate(k).map(([slot, i]) => ({ ...i, slot })) }; store.set('saved', [p, ...savedPlates()].slice(0, 40)); toast('Saved in My Food'); },
  async shareplate() { const k = S.meal, l = onPlate(k); if (await shareText(`My ${k} plate at ${S.plates[k].hall}: ${l.map(([, i]) => i.name).join(', ')}.`, link('plate', { h: S.plates[k].hall, m: k, i: l.map(([s, i]) => S.P.numbers && !i.est ? [s, i.name, i.n || 1, num(i.cal), num(i.pro)] : [s, i.name, i.n || 1]) }))) shared(); },
  less: d => serving(d, -1), more: d => serving(d, 1),
  off(d) { const p = S.plates[d.meal], i = p.items[d.slot]; delete p.items[d.slot]; p.touched = true; savePlates(); teach(i, LESSON.swappedAway); closeSheet(); redraw(d.meal); toast('Took off ' + i.name, () => { p.items[d.slot] = i; savePlates(); teach(i, -LESSON.swappedAway); redraw(d.meal); }); },
  swapone(d) { const p = S.plates[d.meal], h = halls().find(x => x.name === p.hall), i = (h?.meals[d.meal] || []).find(x => x.name === d.name); if (i) { teach(p.items[d.slot], LESSON.swappedAway); teach(i, LESSON.picked); put(d.meal, fill(i), d.slot); } closeSheet(); redraw(d.meal); },
  pick(d) { const i = { ...sheets.results[d.x] }; delete i.own; closeSheet(); if (d.slot) { put(d.meal, i, d.slot); redraw(d.meal); } else { S.log.push({ ...i, n: 1, meal: d.meal }); saveLog(); draw(); toast('Added ' + i.name, () => { S.log.pop(); saveLog(); draw(); }); } },
  unlog(d) { const l = logOf(d.day), [g] = l.splice(+d.x, 1); saveOf(d.day, l); draw(); toast('Removed ' + g.name, () => { l.splice(+d.x, 0, g); saveOf(d.day, l); draw(); }); },
  editlog(d) { sheets.editSheet(d.day, +d.x, logOf(d.day), l => { saveOf(d.day, l); draw(); }); },
  fav() { const { item, again } = sheets.shown, on = toggleFav(item), b = $('.fav'); b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? 'Favorite' : 'Add to favorites'; if (on && !calm.matches) animate(b.firstChild, { scale: [1, 1.6, 1] }, { duration: .4 }); alerts.background(); },
  rate(d) { rate(sheets.shown.item, +d.n); const r = ratings()[sheets.shown.item.name.toLowerCase()] || 0; $$('.stars button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n <= r)); },
  unfav(d) { toggleFav(favs().find(f => f.name === d.name)); draw(); },
  /* campus */
  hall(d) { C.hall = d.x === '' ? null : +d.x; C.q = ''; draw(); scrollTo(0, 0); }, cmeal(d) { C.meal = d.k; draw(); }, ctab(d) { C.tab = d.k; draw(); }, csort(d) { C.sort = d.k; draw(); }, ctype(d, b) { C.types = flip(C.types, d.k); b.setAttribute('aria-pressed', C.types.includes(d.k)); drawMap(); },
  compare() { C.tab = 'compare'; C.meal = S.meal; go('campus'); }, menuitem: d => sheets.menuSheet(halls()[C.hall], C.meal, +d.x),
  puton(d) { const h = halls()[C.hall], i = fill(h.meals[C.meal][d.x]); if (eaten(C.meal)) return toast('You already logged ' + C.meal); if (!onPlate(C.meal).length) S.plates[C.meal] = { hall: h.name, items: {} }; put(C.meal, { ...i, hall: h.name }); teach(i, LESSON.picked); closeSheet(); toast(`${i.name} is on your ${C.meal} plate`); },
  mapto: d => mapView.goTo(+d.lat, +d.lon), visited(d, b) { store.set('visits', [...store.get('visits', []), { type: d.type === 'truck' ? 'truck' : 'place', name: d.name, day: S.day, u: sid() }]); b.textContent = 'Stamped'; b.disabled = true; },
  meet(d) { closeSheet(); sheets.meetSheet(d.hall, async m => { S.P.name = m.from; saveProfile(); closeSheet(); if (await shareText(`Eat with me at ${m.hall}?`, link('meet', { h: m.hall, w: m.when, n: m.note }))) shared(); }); },
  imin: () => shareText(`I’m in for ${got.hall}. See you there!`),
  /* discover */
  fwhen(d) { F.when = d.k; draw(); }, fonly(d) { F.only = flip(F.only, d.k); draw(); }, nofilters() { Object.assign(F, { when: 'all', only: [], food: 'any', meal: 'any' }); draw(); },
  async locate() { try { S.here = await locate(); toast('Showing distance from you'); draw(); } catch { toast('Location is off. Distances start from mid-campus.'); } }, unlocate() { S.here = null; draw(); },
  calendar(d) { const e = findEvent(d.id); if (!e?.start) return; const a = t => { const q = new Date(t); return [q.getUTCFullYear(), q.getUTCMonth() + 1, q.getUTCDate(), q.getUTCHours(), q.getUTCMinutes()]; }; createEvent({ title: e.title, start: a(e.start), startInputType: 'utc', end: a(Math.max(e.end, e.start + 6e4)), endInputType: 'utc', location: e.place || '', url: e.url || undefined, productId: 'myEats' }, (err, v) => err ? toast('Couldn’t make the calendar file') : download('food.ics', v, 'text/calendar')); },
  async shareevent(d) { const e = findEvent(d.id); if (await shareText(`${e.title}. There’s food.`, link('event', { i: e.id, n: e.title, w: e.start, p: e.place }))) shared(); },
  went(d, b) { store.set('visits', [...store.get('visits', []), { type: 'event', name: findEvent(d.id)?.title, day: S.day, u: sid() }]); b.disabled = true; toast('Added to your passport'); },
  onmap(d) { C.tab = 'map'; view = 'campus'; history.replaceState(null, '', '#campus'); draw(); drawMap(d.id); }, findevent(d) { closeSheet(); Object.assign(F, { when: 'all', only: [], food: 'any', meal: 'any' }); go('discover'); $(`#e-${CSS.escape(d.id)}`)?.scrollIntoView({ block: 'center' }); },
  report(d) { sheets.reportSheet(d.place || '', async r => {
    if (r.kind === 'found') spot(r); closeSheet(); draw(); if (r.all) { open(postLink({ ...r, university: sid(), schoolName: school().name }), '_blank', 'noopener'); return; }
    const url = link('report', { k: r.kind, p: r.place, a: r.about, w: Date.now() }), text = `${KINDS[r.kind]}: ${r.place}`;
    if (r.photo && navigator.canShare?.({ files: [r.photo] })) try { await navigator.share({ files: [r.photo], text: `${text} ${url}` }); return shared(); } catch (e) { if (e.name === 'AbortError') return; }
    if (await shareText(text, url)) shared(); }); },
  delspot(d) { store.set(`u.${sid()}.spots`, spots().filter(e => e.id !== d.id)); draw(); }, reloadevents() { S.events = null; loadSchool(); draw(); },
  /* my food */
  mtab(d) { M.tab = d.k; draw(); }, cell: d => sheets.cellSheet(d.day, d.meal, setCell), setcell: setCell,
  fillweek() { const p = plan(), old = { ...p }; let n = 0; for (const d of days()) for (const m of mealKeys()) { if (p[d + m]) continue; const ev = eventIn(d, m), h = bestHall(d, m); if (ev?.free === 'confirmed') p[d + m] = { type: 'event', text: ev.title }; else if (h) p[d + m] = { type: 'hall', text: h.name }; else continue; n++; } store.set(`u.${sid()}.plan`, p); draw(); toast(n ? `Planned ${n} meal${n > 1 ? 's' : ''}` : 'No posted menus to plan from yet', n ? () => { store.set(`u.${sid()}.plan`, old); draw(); } : null); },
  classes: () => sheets.classSheet(c => { S.P.classes.push(c); saveProfile(); draw(); ACT.classes(); }), delclass(d) { S.P.classes.splice(+d.x, 1); saveProfile(); draw(); ACT.classes(); },
  useplate(d) { const p = savedPlates()[d.x]; S.meal = p.meal; S.plates[p.meal] = { hall: p.hall, items: Object.fromEntries(p.items.map(({ slot, ...i }) => [slot, i])), touched: true }; savePlates(); go('plate'); toast('Check today’s menu: these may not all be out'); },
  dropplate(d) { const l = savedPlates(), [g] = l.splice(+d.x, 1); store.set('saved', l); draw(); toast('Plate deleted', () => { l.splice(+d.x, 0, g); store.set('saved', l); draw(); }); },
  forget() { store.del('taste'); draw(); toast('Forgotten'); }, async sharetaste() { if (await shareText('Compare food favorites with me.', link('taste', { i: favs().map(f => f.name).slice(0, 40) }))) shared(); }, async sharepass() { if (await shareText(`My ${school().short} food passport.`, link('passport', { i: myPassport().filter(s => s.got).map(s => s.id) }))) shared(); },
  takeplate() { S.plates[got.meal] = { hall: got.hall, items: Object.fromEntries(got.items.map(({ slot, ...i }) => [slot, fill(i)])), touched: true }; savePlates(); S.meal = got.meal; closeSheet(); go('plate'); },
  /* settings */
  school() { openSheet(`<h2>Find your school</h2>${sheets.finder()}`, 'Find your school'); sheets.wireFinder((id, other) => { closeSheet(); pickSchool(id, other); }); }, menuhelp: () => ACT.paste(), helpschool: sheets.helpSchool,
  paste() { sheets.pasteSheet(() => { S.plates = Object.fromEntries(Object.entries(S.plates).filter(([k]) => eaten(k))); fillPlates(true); C.hall = null; go('plate'); toast('Plates built from your menu'); }); }, reload() { S.menuState = 'loading'; loadSchool(true); redraw(); },
  color(d) { S.P.color = d.c; saveProfile(); look(); $$('.sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === d.c)); }, async install() { await installer.run(); draw(); },
  export() { download(`myeats-${S.day}.json`, JSON.stringify({ app: 'myEats', version: 2, saved: new Date().toISOString(), data: store.dump() }, null, 2)); },
  import() { const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'application/json,.json' }); i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()); if (d.app !== 'myEats' || typeof d.data !== 'object') throw 0; store.load(d.data); location.reload(); } catch { toast('That file isn’t a myEats export'); } }; i.click(); },
  wipe: () => openSheet(`<h2>Delete everything?</h2><p>This removes your school, plates, food log and settings from this device. It can’t be undone.</p><div class="acts">${btn('wipeyes', 'Delete it all', { cls: 'danger' })}${btn('close', 'Keep my data')}</div>`, 'Delete everything'),
  wipeyes() { store.wipe(); caches?.delete('myeats-alerts'); resetProfile(); Object.assign(S, { menu: null, events: null, places: null, reports: [], plates: {}, log: [] }); W.step = 0; view = 'plate'; closeSheet(); look(); draw(); }, replay() { S.P.ready = false; W.step = 0; draw(); },
  /* first visit */
  toschools: toSchools, findschool() { openSheet(`<h2>Find your school</h2>${sheets.finder()}`, 'Find your school'); sheets.wireFinder((id, other) => { closeSheet(); choose(id, other); }); $('#sq').focus(); }, unpick, enter() { flood($('#schools .goo'), () => { W.step = 1; welcome(); }); }, next() { W.step++; welcome(); }, back() { W.step--; welcome(); },
  finish() { S.P.ready = true; saveProfile(); W.step = 0; flood($('.ask .goo'), () => { startDay(); go('plate'); loadSchool(); }); }
};
function serving(d, by) { const i = S.plates[d.meal].items[d.slot]; i.n = Math.max(1, Math.min(6, (i.n || 1) + by)); S.plates[d.meal].touched = true; savePlates(); redraw(d.meal); sheets.foodSheet(d.meal, d.slot); }

/* ---------- events ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b.dataset, b); else if (e.target === sheet()) closeSheet(); }, true); // capture: the drag library stops clicks it doesn't own
document.addEventListener('input', e => { if (e.target.id === 'q') { C.q = e.target.value; $('#list').innerHTML = menuList(); } if (e.target.id === 'mapq') { C.find = e.target.value; drawMap(); } });
document.addEventListener('change', async e => {
  const t = e.target, P = S.P; if (t.id === 'only') { C.only = t.checked; $('#list').innerHTML = menuList(); return; } if (t.id === 'ffood') { F.food = t.value; return draw(); } if (t.id === 'fmeal') { F.meal = t.value; return draw(); }
  if (t.id === 'numbers') { P.numbers = t.checked; saveProfile(); return draw(); } if (t.id === 'reports-on') { P.reports = t.checked; if (!t.checked) S.reports = []; saveProfile(); return; }
  if (!t.name || !(t.name in P)) return;
  if (t.name === 'alerts' && t.checked && 'Notification' in window && Notification.permission === 'default') await Notification.requestPermission().catch(() => {});
  if (t.type === 'checkbox') P[t.name] = $$(`input[name="${t.name}"]:checked`).map(x => x.value); else if (t.type === 'number') { const lo = +t.min, hi = +t.max; P[t.name] = Math.min(hi, Math.max(lo, num(t.value) || lo)); t.value = P[t.name]; } else P[t.name] = t.value;
  saveProfile(); if (t.name === 'alerts') { alerts.check(toast); alerts.background(); } else if (S.menu) fillPlates(true);
});
tinykeys(window, { ArrowRight: e => { if (e.target.id === 'scene') { e.preventDefault(); stepMeal(1); } }, ArrowLeft: e => { if (e.target.id === 'scene') { e.preventDefault(); stepMeal(-1); } }, '/': e => { const q = $('#q'); if (q && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); q.focus(); } } });
function follow() { const l = readLink(location.hash); if (l) { history.replaceState(null, '', S.P.ready ? '#plate' : location.pathname); if (S.P.ready && !shown) draw(); openShared(l); return true; } return false; }
addEventListener('hashchange', () => { if (!follow() && S.P.ready) go(location.hash.slice(1)); }); addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', scrolled); addEventListener('online', () => loadSchool());
document.addEventListener('visibilitychange', () => { if (document.hidden || !S.P.ready) return; if (dayKey(new Date(), tz()) !== S.day) { lastCal = 0; M.week = {}; C.hall = null; startDay(); draw(); } loadSchool(); });

/* ---------- start ---------- */
$('.logo').innerHTML = MARK + '<span>myEats</span>'; wireSheet(); stage.init(Object.assign(document.createElement('canvas'), { className: 'gl' })); startDay(); tidy(addDays(S.day, -1)); look();
if (VIEWS[location.hash.slice(1)]) view = location.hash.slice(1);
const font = document.fonts?.load ? Promise.race([document.fonts.load('40px Graduate'), new Promise(r => setTimeout(r, 900))]).catch(() => {}) : Promise.resolve();
font.then(() => { document.body.classList.remove('boot'); if (halls().length) fillPlates(); draw(); follow(); loadSchool(); setInterval(() => { if (!document.hidden) alerts.check(t => toast(t)); }, 3e5); });
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
