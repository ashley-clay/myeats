// Settings: the profile, alerts, privacy and the open source link.
import qrcode from 'qrcode-generator';
import { S, DIETS, MEALS, halls, school } from '../state.js';
import { $, esc, ic, btn } from '../ui.js';
import { ALLERGENS } from '../../recommendations/rules.js';
import { CUISINES } from '../../recommendations/cuisine.js';
import { REPO } from '../data/reports.js';
import { STATUS, UNIVERSITIES } from '../data/universities.js';
import { ago } from '../core/dates.js';
import { ALERTS } from '../alerts.js';

const COLORS = [['Tomato', '#e5402b'], ['Orange', '#f2760c'], ['Gold', '#f0b323'], ['Green', '#17794a'], ['Teal', '#0b7f86'], ['Sky', '#3d8fe0'], ['Navy', '#1c3f7c'], ['Purple', '#5b3a9e'], ['Maroon', '#8a1f3d'], ['Black', '#23262b']];
export const radio = (n, l, v) => `<div class="picks">${l.map(([k, t]) => `<label><input type="radio" name="${n}" value="${k}" ${v === k ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
export const checks = (n, l, v) => `<div class="picks">${l.map(k => { const [a, t] = Array.isArray(k) ? k : [k, k[0].toUpperCase() + k.slice(1)]; return `<label><input type="checkbox" name="${n}" value="${esc(a)}" ${v.includes(a) ? 'checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div>`;
export const allergyWarning = `<p class="warn">${ic('info')}Menus can be wrong or miss an allergen. Always check the sign or ask the dining staff.</p>`;

export function overall(u) {
  const d = u.dining?.status, e = u.events?.status, ok = [d, e].filter(s => s === 'verified').length;
  return ok === 2 ? 'verified' : ok ? 'partial' : [d, e].includes('awaiting-authorization') ? 'awaiting-authorization' : 'unavailable';
}
export function sourceBox(u) {
  const word = { verified: 'Working', partial: 'Partly working', 'awaiting-authorization': 'Waiting for the school’s permission', unavailable: 'Not found yet' }, st = S.status?.universities?.[u.id] || {}, at = x => x?.lastSuccess ? `, last read ${ago(Date.parse(x.lastSuccess))}` : '';
  return `<ul class="srcs"><li><b>Menus</b><span>${word[u.dining.status]}${at(st.dining)}</span></li><li><b>Events</b><span>${word[u.events.status]}${at(st.events)}</span></li><li><b>Map</b><span>${st.places?.count ? `${st.places.count} places from OpenStreetMap` : 'OpenStreetMap'}</span></li></ul>`;
}
export function settingsView() {
  const P = S.P, u = school(), o = overall(u), swatch = [...(COLORS.some(c => c[1] === u.colors.felt) ? [] : [[u.short, u.colors.felt]]), ...COLORS];
  return `<div class="topline"><div><h1>Settings</h1><h2 class="vh">Details</h2><p>No account. Everything stays on this device.</p></div></div><div class="cols">
  <section class="card"><h3>School</h3><div class="line2"><div><b>${esc(u.name)}</b><small>${STATUS[o][0]}</small></div>${btn('school', 'Change', { cls: 'quiet sm' })}</div>${u.id === 'other' ? '' : sourceBox(u)}<button type="button" class="lnk" data-act="menuhelp">${ic('book-open')}Paste a menu</button>${o === 'verified' ? '' : `<button type="button" class="lnk" data-act="helpschool">${ic('git-pull-request')}Help connect this school</button>`}</section>
  <section class="card"><h3>Theme</h3><p class="mute first">Your plate’s rim wears this color.</p><div class="sw" role="group" aria-label="Plate color">${swatch.map(([n, c]) => `<button type="button" data-act="color" data-c="${c}" style="--c:${c}" aria-label="${esc(n)}" aria-pressed="${P.color === c}">${ic('check')}</button>`).join('')}</div></section>
  <section class="card"><h3>How you eat</h3>${radio('diet', DIETS, P.diet)}<h4>Meals you want plates for</h4>${checks('meals', MEALS.map(m => [m[0], m[1]]), P.meals)}</section>
  <section class="card"><h3>Allergies</h3>${checks('allergies', ALLERGENS, P.allergies)}<label class="fl">Never give me<input name="never" value="${esc(P.never)}" placeholder="kiwi, red dye, gelatin"></label>${allergyWarning}</section>
  <section class="card"><h3>What you love</h3>${checks('cuisines', CUISINES, P.cuisines)}<label class="fl">More of this<input name="likes" value="${esc(P.likes)}" placeholder="chicken, pasta, avocado"></label><label class="fl">Skip this<input name="dislikes" value="${esc(P.dislikes)}" placeholder="olives, mushrooms"></label>${halls().length > 1 ? `<h4>Halls you go to</h4>${checks('halls', halls().map(h => h.name), P.halls)}<p class="mute">Pick none to use all of them.</p>` : ''}</section>
  <section class="card"><h3>Goals and numbers</h3>${radio('goal', [['balanced', 'Eat balanced'], ['protein', 'Get more protein']], P.goal)}<label class="check gap"><input type="checkbox" id="numbers" ${P.numbers ? 'checked' : ''}><span></span>Show calories and grams</label>${P.numbers ? `<div class="g2"><label class="fl">Calories a day<input name="cal" type="number" inputmode="numeric" min="1400" max="6000" value="${P.cal}"></label><label class="fl">Protein (g)<input name="pro" type="number" inputmode="numeric" min="30" max="350" value="${P.pro}"></label></div><p class="mute">Not sure? 2,000 is the number on US food labels. Your campus health center can help you find yours.</p>` : ''}</section>
  <section class="card"><h3>Alerts</h3><p class="mute first">All off until you choose. They show when you open myEats. On Android, the installed app can also check in the background.</p>${ALERTS.map(([k, t]) => `<label class="check"><input type="checkbox" name="alerts" value="${k}" ${P.alerts.includes(k) ? 'checked' : ''}><span></span>${t}</label>`).join('')}</section>
  <section class="card"><h3>Location</h3><p class="mute first">${S.here ? 'On for this visit. It never leaves your device.' : 'Off. Distances start from the middle of campus.'}</p>${S.here ? btn('unlocate', 'Turn it off', { cls: 'quiet sm' }) : btn('locate', 'Use my location', { icon: 'locate-fixed', cls: 'quiet sm' })}</section>
  <section class="card app"><h3>Get the app</h3>${installBox()}</section>
  <section class="card"><h3>Your data</h3><p class="mute first">Your profile, plates and log are stored in this browser and nowhere else.</p><label class="check"><input type="checkbox" id="reports-on" ${P.reports ? 'checked' : ''}><span></span>Show food reports from students</label><button type="button" class="lnk" data-act="export">${ic('download')}Export my data</button><button type="button" class="lnk" data-act="import">${ic('upload')}Bring in an export</button><button type="button" class="lnk" data-act="replay">${ic('refresh-cw')}Watch the opening again</button><button type="button" class="lnk" data-act="wipe">${ic('trash-2')}Delete everything</button></section>
  <section class="card"><h3>About myEats</h3><p>Free, open source, and made by a student. ${UNIVERSITIES.length} schools are in the directory, and anyone can add one.</p><a class="lnk" href="https://github.com/${REPO}" target="_blank" rel="noopener">${ic('github')}See the code on GitHub</a><a class="lnk" href="https://github.com/${REPO}/blob/main/docs/CREDITS.md" target="_blank" rel="noopener">${ic('heart')}Projects myEats is built with</a><p class="mute">myEats isn’t run by any school or dining company. School names belong to their schools.</p></section></div>`;
}
let deferred = null; export const installer = { get ready() { return !!deferred; }, async run() { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; } };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; const b = $('.card.app'); if (b) b.innerHTML = '<h3>Get the app</h3>' + installBox(); });
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function installBox() {
  if (installed()) return '<p>You have the app on this device.</p>';
  return `${deferred ? btn('install', 'Install myEats', { icon: 'download', cls: 'go' }) : ''}<div class="how"><div><b>iPhone</b><p>Open this page in Safari, tap Share, then “Add to Home Screen”.</p></div><div><b>Android</b><p>In Chrome, open the menu and tap “Add to Home screen”.</p></div><div><b>Computer</b><p>In Chrome or Edge, click the install icon in the address bar.</p></div></div>${matchMedia('(hover:hover)').matches ? `<div class="qr">${qr(location.origin + location.pathname)}<p>Point your phone’s camera here to open myEats on it.</p></div>` : ''}`;
}
export const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); };
