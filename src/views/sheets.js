// The panels that slide up: food pages, adding food, picking a school, pasting a menu, reports and planning.
import Fuse from 'fuse.js';
import { S, MEALS, mealName, school, sid, halls, eaten, isFav, ratings, put, saveLog, favs } from '../state.js';
import { $, esc, ic, art, num, btn, seg, openSheet, closeSheet, turntable, toast, safeUrl } from '../ui.js';
import { fill, QUICK } from '../../recommendations/kinds.js';
import { whyNot } from '../../recommendations/rules.js';
import { SLOTS } from '../../recommendations/plate.js';
import { cuisineOf } from '../../recommendations/cuisine.js';
import { parsePasted } from '../../recommendations/paste.js';
import { UNIVERSITIES, STATUS, byId } from '../data/universities.js';
import COLLEGES from '../data/colleges.json';
import { KINDS, REPO } from '../data/reports.js';
import { overall } from './settings.js';
import { plan, bestHall, eventIn } from './food.js';
import { shortDay } from '../core/dates.js';
import { compareHalls } from '../../recommendations/insights.js';
import { store } from '../core/store.js';

/* ---------- food page ---------- */
export function quality(i) {
  if (i.own) return ['Your entry', 'You typed this one, so the numbers are typical ones for this kind of food.'];
  if (i.est) return ['Estimated', 'This menu lists no nutrition, so these are typical numbers for this kind of food.'];
  return i.ingredients ? ['From the school', 'Nutrition and ingredients come from the school’s posted menu.'] : ['Nutrition from the school', 'The school posts these numbers but no ingredient list.'];
}
export function foodFacts(i) {
  const n = i.n || 1, [q, say] = quality(i), r = ratings()[i.name.toLowerCase()] || 0, c = cuisineOf(i.name);
  return `${i.desc ? `<p>${esc(i.desc)}</p>` : ''}${S.P.numbers ? `<div class="facts">${[['Calories', i.cal, ''], ['Protein', i.pro, 'g'], ['Carbs', i.carb, 'g'], ['Fat', i.fat, 'g']].map(([a, v, u]) => `<div><b>${v == null ? '-' : num(v) * n + u}</b><small>${a}</small></div>`).join('')}</div>${i.serving ? `<p class="mute">One serving is ${esc(i.serving)}.</p>` : ''}` : ''}
  <p class="qual ${i.est || i.own ? 'est' : ''}"><b>${q}.</b> ${say}</p>
  <p><b>Allergens.</b> ${(i.allergens || []).length ? esc(i.allergens.join(', ')) : i.marked ? 'None marked on this menu.' : 'Not listed on this menu. Ask the dining staff.'}</p>
  ${i.ingredients ? `<details><summary>Ingredients</summary><p class="mute">${esc(i.ingredients)}</p></details>` : ''}
  ${(i.tags || []).length || c ? `<p class="tags">${[...(i.tags || []), ...(c ? [c] : [])].map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
  <div class="ratef"><div class="stars" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map(s => `<button type="button" data-act="rate" data-n="${s}" aria-pressed="${s <= r}" aria-label="${s} star${s > 1 ? 's' : ''}">${ic('star')}</button>`).join('')}</div><button type="button" class="btn quiet sm fav" data-act="fav" aria-pressed="${isFav(i.name)}">${ic('heart')}<span>${isFav(i.name) ? 'Favorite' : 'Add to favorites'}</span></button></div>`;
}
export let shown = null; // the food on the open food page, for ratings and favorites
export function foodSheet(meal, slot) {
  const p = S.plates[meal], i = p.items[slot], h = halls().find(x => x.name === p.hall), role = slot === 'main' ? 'main' : slot === 'cup' ? 'sweet' : 'side'; shown = { item: i, again: () => foodSheet(meal, slot) };
  const swaps = (h?.meals[meal] || []).map(fill).filter(a => a.role === role && a.name !== i.name && !whyNot(a, S.P)).slice(0, 12);
  openSheet(`${turntable(i)}<h2>${esc(i.name)}</h2><p class="mute">${esc([p.hall, i.station].filter(Boolean).join(', '))}</p>${foodFacts(i)}
  ${eaten(meal) ? '' : `<div class="acts"><div class="step"><button type="button" data-act="less" data-meal="${meal}" data-slot="${slot}" aria-label="Fewer servings">${ic('minus')}</button><span>${i.n || 1} serving${(i.n || 1) > 1 ? 's' : ''}</span><button type="button" data-act="more" data-meal="${meal}" data-slot="${slot}" aria-label="More servings">${ic('plus')}</button></div>${btn('off', 'Take it off', { data: { meal, slot } })}</div>
  ${swaps.length ? `<h3>Swap it for</h3><ul class="rows">${swaps.map(a => `<li><button type="button" class="rowb" data-act="swapone" data-meal="${meal}" data-slot="${slot}" data-name="${esc(a.name)}">${art(a.kind, 'sm')}<div><b>${esc(a.name)}</b>${S.P.numbers ? `<small>${a.est ? 'about ' : ''}${num(a.cal)} cal</small>` : ''}</div></button></li>`).join('')}</ul>` : ''}`}`, i.name);
}
export function menuSheet(h, meal, x) {
  const i = fill(h.meals[meal][x]), no = whyNot(i, S.P); shown = { item: i, again: () => menuSheet(h, meal, x) };
  openSheet(`${turntable(i)}<h2>${esc(i.name)}</h2><p class="mute">${esc([h.name, i.station].filter(Boolean).join(', '))}</p>${no ? `<p class="warn">${ic('info')}${esc(no)}</p>` : ''}${foodFacts(i)}<div class="acts">${btn('puton', `Put on my ${meal} plate`, { cls: 'go', data: { x } })}</div>`, i.name);
}
export let results = [];
export function addSheet(meal, slot) {
  openSheet(`<h2>${slot ? 'Add to your plate' : 'Add food'}</h2><p class="mute">${slot ? mealName(meal) : 'Log something you ate'}</p><label class="search">${ic('search')}<input id="aq" type="search" placeholder="Search foods" aria-label="Search foods" autocomplete="off"></label>${slot ? '' : seg('logmeal', MEALS.map(([m, n]) => [m, n]), meal, 'Meal', 'full')}<ul class="rows" id="ares"></ul>`, 'Add food');
  const all = [...new Map([...halls().flatMap(h => (h.meals[meal] || []).map(i => ({ ...fill(i), hall: h.name }))), ...QUICK].map(i => [i.name.toLowerCase(), i])).values()], F = new Fuse(all, { keys: ['name'], threshold: .36, ignoreLocation: true });
  const show = () => {
    const q = $('#aq').value.trim(); let l = q ? F.search(q).map(r => r.item) : all;
    if (q && !l.some(i => i.name.toLowerCase() === q.toLowerCase())) l = [...l.slice(0, 20), { ...fill({ name: q }), own: true }]; results = l = l.slice(0, 40);
    $('#ares').innerHTML = l.map((i, x) => { const no = whyNot(i, S.P); return `<li class="${no ? 'off' : ''}"><button type="button" class="rowb" data-act="pick" data-x="${x}" data-meal="${meal}" data-slot="${slot}">${art(i.kind, 'sm')}<div><b>${i.own ? `Add “${esc(i.name)}”` : esc(i.name)}</b><small>${[i.hall ? esc(i.hall) : '', S.P.numbers ? `${i.est ? 'about ' : ''}${num(i.cal)} cal` : ''].filter(Boolean).join(' · ')}</small>${no ? `<small class="no">${esc(no)}</small>` : ''}</div>${ic('plus')}</button></li>`; }).join('');
  }; $('#aq').oninput = show; show();
}
export function editSheet(day, x, log, save) {
  const i = log[x]; openSheet(`<h2>${esc(i.name)}</h2><form id="lf"><label class="fl">Servings<input id="l1" type="number" min="1" max="6" value="${i.n || 1}"></label><label class="fl">Meal<select id="l2">${MEALS.map(([k, n]) => `<option value="${k}" ${k === i.meal ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${S.P.numbers ? `<label class="fl">Calories in one serving<input id="l3" type="number" min="0" max="3000" value="${num(i.cal)}"></label>` : ''}<button class="btn go">Save</button></form>`, 'Edit food');
  $('#lf').onsubmit = e => { e.preventDefault(); const cal = $('#l3') ? num($('#l3').value) : i.cal; log[x] = { ...i, n: Math.max(1, Math.min(6, num($('#l1').value) || 1)), meal: $('#l2').value, cal, est: cal === i.cal ? i.est : false }; save(log); closeSheet(); };
}

/* ---------- schools ---------- */
export const finder = () => `<label class="search big">${ic('search')}<input id="sq" type="search" placeholder="Type your school" aria-label="Type your school" autocomplete="off" autocapitalize="words"></label><ul class="rows" id="sres"></ul>`;
export function wireFinder(then) {
  const known = new Set(UNIVERSITIES.flatMap(u => [u.name, ...(u.aliases || [])]).map(n => n.toLowerCase()));
  const all = [...UNIVERSITIES.map(u => ({ id: u.id, name: u.name, alt: [u.short, ...(u.aliases || [])].join(' '), where: `${u.city}, ${u.state}` })), ...COLLEGES.filter(c => !known.has(c[0].toLowerCase())).map(c => ({ id: 'other', name: c[0], alt: '', where: `${c[1]}, ${c[2]}` }))];
  const F = new Fuse(all, { keys: [{ name: 'name', weight: 2 }, { name: 'alt', weight: 2 }, 'where'], threshold: .3, ignoreLocation: true, includeScore: true });
  const row = s => { const u = s.id !== 'other' && byId(s.id); return `<li><button type="button" class="rowb" data-sid="${s.id}" data-name="${esc(s.name)}">${u ? `<i class="pn big" style="--tray:${u.colors.felt}"></i>` : ic('school')}<div><b>${esc(s.name)}</b><small>${esc(s.where)}${u ? ` · ${STATUS[overall(u)][0]}` : ' · Paste your menu'}</small></div>${ic('chevron-right')}</button></li>`; };
  const show = () => { const q = $('#sq').value.trim(), l = q.length < 2 ? all.slice(0, UNIVERSITIES.length) : F.search(q, { limit: 40 }).map(r => ({ ...r.item, s: r.score - (r.item.id !== 'other' ? .15 : 0) - (r.item.name.toLowerCase().startsWith(q.toLowerCase()) ? .2 : 0) })).sort((a, b) => a.s - b.s).slice(0, 8);
    $('#sres').innerHTML = l.map(row).join('') + (q.length > 2 ? `<li><button type="button" class="rowb" data-sid="other" data-name="${esc(q)}">${ic('plus')}<div><b>Use “${esc(q)}”</b><small>My school isn’t in the list</small></div></button></li>` : ''); };
  $('#sq').oninput = show; show(); $('#sres').onclick = e => { const b = e.target.closest('[data-sid]'); if (b) then(b.dataset.sid, b.dataset.sid === 'other' ? b.dataset.name : ''); };
}
export function helpSchool() {
  const u = school(); openSheet(`<h2>Help connect ${esc(u.short)}</h2><p>Every school in myEats is one small file. If your school posts its menu or events anywhere public, myEats can probably read it.</p>
  <div class="opt"><h3>Tell us where to look</h3><p>Send the web address of your dining menu or events page. No coding.</p><a class="btn go" href="https://github.com/${REPO}/issues/new?${new URLSearchParams({ template: 'add-a-university.yml', title: `[School] ${u.name}`, school: u.name })}" target="_blank" rel="noopener">Suggest a source</a></div>
  <div class="opt"><h3>Add it yourself</h3><p>The guide takes you from one file to a pull request.</p><a class="btn quiet" href="https://github.com/${REPO}/blob/main/docs/ADD_A_UNIVERSITY.md" target="_blank" rel="noopener">Read the guide</a></div>
  ${u.dining?.status === 'awaiting-authorization' ? `<div class="opt"><h3>Ask your dining team</h3><p>${esc(u.dining.note || 'The school’s menu system asks automated readers to stay out.')} A yes from them is all it takes.</p><a class="btn quiet" href="https://github.com/${REPO}/blob/main/docs/ASK_YOUR_SCHOOL.md" target="_blank" rel="noopener">Copy a letter to send</a></div>` : ''}`, 'Help connect a school');
}

/* ---------- pasted menus ---------- */
export function pasteSheet(done) {
  const page = safeUrl(school().dining?.page), g = 'https://www.google.com/search?q=' + encodeURIComponent(`${school().name} dining hall menu today`);
  openSheet(`<h2>Paste today’s menu</h2><p class="mute">Copy the menu from your dining page. One food on each line, or separated by commas. Breakfast, Lunch and Dinner headings are sorted for you.</p><a class="lnk" href="${page || g}" target="_blank" rel="noopener">${ic('external-link')}Open ${page ? `${esc(school().short)}’s menu page` : 'a search for your menu'}</a><form id="pf"><label class="fl">Dining hall<input id="ph" placeholder="Main dining hall"></label><label class="fl">Menu<textarea id="pt" rows="8" placeholder="Lunch&#10;Grilled chicken&#10;Brown rice&#10;Roasted broccoli&#10;Chocolate chip cookie"></textarea></label><p id="perr" class="err" role="status"></p><button class="btn go">Build my plates</button></form>`, 'Paste a menu');
  $('#pf').onsubmit = e => { e.preventDefault(); const m = parsePasted($('#pt').value); if (!m) { $('#perr').textContent = 'No foods found yet. Paste at least one food name.'; return; }
    const name = $('#ph').value.trim() || 'My dining hall', old = S.menu?.pasted ? halls().filter(h => h.name !== name) : []; S.menu = { university: sid(), date: S.day, pasted: true, halls: [{ id: name, name, meals: m }, ...old] }; store.set(`u.${sid()}.menu.${S.day}`, S.menu); closeSheet(); done(); };
}

/* ---------- food reports ---------- */
export function reportSheet(place, done) {
  openSheet(`<h2>${place ? 'What’s happening there?' : 'You found food'}</h2><form id="rf"><fieldset class="picks">${Object.entries(KINDS).map(([k, t]) => `<label><input type="radio" name="rk" value="${k}" ${k === (place ? 'has' : 'found') ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><label class="fl">Where is it?<input id="r1" required maxlength="120" value="${esc(place || '')}" placeholder="Student center, second floor"></label><label class="fl">What is it?<input id="r2" maxlength="200" placeholder="Pizza left over from a club meeting"></label><label class="fl">Photo, if you have one<input id="r3" type="file" accept="image/*"></label>
  <button class="btn go" value="friends">Send it to friends</button><button class="btn quiet" value="all">Post it for everyone at ${esc(school().short)}</button></form><p class="mute">Sending to friends uses a link and needs nothing. Posting for everyone opens GitHub, needs a free account there, and is public. Reports fade on their own after a few hours.</p>`, 'Report food');
  $('#rf').onsubmit = e => { e.preventDefault(); done({ kind: $('[name=rk]:checked').value, place: $('#r1').value.trim(), about: $('#r2').value.trim(), photo: $('#r3').files[0] || null, all: e.submitter?.value === 'all' }); };
}

/* ---------- planning ---------- */
export function cellSheet(day, meal, save) {
  const ev = eventIn(day, meal), list = compareHalls((day === S.day ? S.menu : null)?.halls || [], meal, S.P, null), best = bestHall(day, meal), cur = plan()[day + meal], names = [...new Set([best?.name, ...list.map(h => h.name), ...halls().map(h => h.name)].filter(Boolean))];
  openSheet(`<h2>${shortDay(day)} ${meal}</h2>${ev ? `<div class="opt"><h3>Food event</h3><p>${esc(ev.title)}</p>${btn('setcell', 'Go to this', { cls: 'go', data: { day, meal, type: 'event', text: ev.title } })}</div>` : ''}${names.length ? `<h3>Dining halls</h3><ul class="rows">${names.map(n => `<li><button type="button" class="rowb" data-act="setcell" data-day="${day}" data-meal="${meal}" data-type="hall" data-text="${esc(n)}"><div><b>${esc(n)}</b>${n === best?.name ? '<small>Best match for you</small>' : ''}</div>${ic('plus')}</button></li>`).join('')}</ul>` : ''}<form id="cf" class="inl"><input id="c1" maxlength="60" placeholder="Something else" aria-label="Your own plan" value="${cur?.type === 'own' ? esc(cur.text) : ''}"><button class="btn">Save</button></form>${cur ? `<button type="button" class="lnk" data-act="setcell" data-day="${day}" data-meal="${meal}" data-type="">${ic('trash-2')}Clear this meal</button>` : ''}`, 'Plan a meal');
  $('#cf').onsubmit = e => { e.preventDefault(); const t = $('#c1').value.trim(); if (t) save({ day, meal, type: 'own', text: t }); };
}
export function classSheet(save) {
  const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  openSheet(`<h2>My class times</h2><p class="mute">myEats points out food events and meals that land during class.</p>${S.P.classes.length ? `<ul class="rows plain">${S.P.classes.map((c, x) => `<li><div><b>${esc(c.name || 'Class')}</b><small>${c.days.join(', ')}, ${c.start} to ${c.end}</small></div><button type="button" class="ib" data-act="delclass" data-x="${x}" aria-label="Remove ${esc(c.name || 'class')}">${ic('x')}</button></li>`).join('')}</ul>` : ''}<form id="kf"><label class="fl">Name<input id="k1" maxlength="30" placeholder="Chemistry"></label><fieldset class="picks days">${D.map(d => `<label><input type="checkbox" name="kd" value="${d}"><span>${d}</span></label>`).join('')}</fieldset><div class="g2"><label class="fl">Starts<input id="k2" type="time" required value="11:00"></label><label class="fl">Ends<input id="k3" type="time" required value="12:15"></label></div><p id="kerr" class="err" role="status"></p><button class="btn go">Add class</button></form>`, 'Class times');
  $('#kf').onsubmit = e => { e.preventDefault(); const days = [...document.querySelectorAll('[name=kd]:checked')].map(x => x.value), start = $('#k2').value, end = $('#k3').value; if (!days.length || end <= start) { $('#kerr').textContent = days.length ? 'The end needs to be after the start.' : 'Pick at least one day.'; return; } save({ name: $('#k1').value.trim(), days, start, end }); };
}
export function meetSheet(hall, done) {
  const d = new Date(Date.now() + 36e5), v = `${S.day}T${String(d.getHours()).padStart(2, '0')}:00`;
  openSheet(`<h2>Eat together</h2><p class="mute">Make a link. Whoever opens it sees the place, the time and what’s on the menu. No account.</p><form id="mf"><label class="fl">Where<input id="m1" required maxlength="80" value="${esc(hall || '')}" list="mh"><datalist id="mh">${halls().map(h => `<option value="${esc(h.name)}">`).join('')}</datalist></label><label class="fl">When<input id="m2" type="datetime-local" required value="${v}"></label><label class="fl">Your name, if you want<input id="m3" maxlength="24" value="${esc(S.P.name)}"></label><label class="fl">Note<input id="m4" maxlength="120" placeholder="Saving us a table by the window"></label><button class="btn go">Share the invite</button></form>`, 'Eat together');
  $('#mf').onsubmit = e => { e.preventDefault(); done({ hall: $('#m1').value.trim(), when: +new Date($('#m2').value), from: $('#m3').value.trim(), note: $('#m4').value.trim() }); };
}
