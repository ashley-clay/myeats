// Discover: campus events that say they have food, plus food students report. Nothing is listed as free unless the source says so.
import { S, school, sid } from '../state.js';
import { esc, ic, btn, chips, note, empty, safeUrl, attrs } from '../ui.js';
import { store } from '../core/store.js';
import { dayWord, clock, ago, hourIn, dayKey, minutesIn } from '../core/dates.js';
import { miles, walk } from '../core/geo.js';
import { live } from '../data/universities.js';
import { KINDS } from '../data/reports.js';

export const F = { when: 'all', only: [], food: 'any', meal: 'any' };
const FOODS = [['any', 'Any food'], ['pizza', 'Pizza'], ['meal', 'Full meals'], ['dessert', 'Desserts'], ['snack', 'Snacks'], ['drink', 'Coffee and drinks']];
const mealOf = e => { const h = hourIn(school().timezone, new Date(e.start)); return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner'; };
export const spots = () => store.get(`u.${sid()}.spots`, []).filter(e => e.end > Date.now());
export const origin = () => S.here || school().location;
export const placeOf = e => e.lat != null ? e : (S.places || []).find(p => e.place && p.name.length > 5 && e.place.toLowerCase().includes(p.name.toLowerCase())) || null;
export function clash(e) {
  const z = school().timezone, d = new Date(e.start).toLocaleDateString('en-US', { weekday: 'short', timeZone: z }), a = minutesIn(z, new Date(e.start)), b = a + Math.max(15, (e.end - e.start) / 6e4), t = s => { const [h, m] = s.split(':'); return h * 60 + +m; };
  return S.P.classes.find(c => c.days.includes(d) && t(c.start) < b && t(c.end) > a);
}

export function filtered() {
  const z = school().timezone, now = Date.now(), today = dayKey(new Date(), z);
  return [...(S.events || []), ...spots()].filter(e => e.end > now).sort((a, b) => a.start - b.start).filter(e => {
    const w = dayWord(e.start, z); if (F.when === 'today' && w !== 'Today' || F.when === 'tomorrow' && w !== 'Tomorrow' || F.when === 'week' && Date.parse(dayKey(new Date(e.start), z)) - Date.parse(today) > 6 * 864e5) return false;
    if (F.meal !== 'any' && mealOf(e) !== F.meal || F.food !== 'any' && !(e.kinds || []).includes(F.food)) return false;
    if (F.only.includes('free') && e.free !== 'confirmed' || F.only.includes('open') && e.open !== 'everyone' || F.only.includes('rsvp') && !e.registration) return false;
    if (F.only.includes('near')) { const p = placeOf(e), o = origin(); if (!p || !o || miles(o, p) > .6) return false; }
    return true;
  });
}
const COST = { confirmed: ['Free food', 'yes'], offered: ['Food offered, cost not stated', ''], paid: ['Food may cost money', ''] };
const OPEN = { everyone: 'Open to everyone', students: 'Students only', members: 'Members only' };

function ticket(e) {
  const z = school().timezone, now = Date.now(), p = placeOf(e), o = origin(), c = clash(e), [cost, yes] = COST[e.free] || COST.offered, url = safeUrl(e.url), rsvp = safeUrl(e.rsvp);
  return `<article class="tick" id="e-${esc(e.id)}"><div class="stub"><b>${dayWord(e.start, z)}</b><span>${e.allDay ? 'All day' : clock(e.start, z)}</span>${e.start <= now ? '<em>On now</em>' : e.start - now < 108e5 ? '<em>Soon</em>' : ''}</div><div class="tb"><h3>${esc(e.title)}</h3>
  <p>${[e.host, e.place].filter(Boolean).map(esc).join(' · ')}${p && o ? ` · ${walk(miles(o, p))}${S.here ? '' : ' from mid-campus'}` : ''}</p>${e.food ? `<p class="fdn">${esc(e.food)}</p>` : ''}
  <p class="tags">${e.mine ? '<span>Added by you</span>' : `<span class="${yes}">${cost}</span>`}${OPEN[e.open] ? `<span>${OPEN[e.open]}</span>` : ''}${e.registration ? '<span>Sign-up needed</span>' : ''}${c ? `<span class="hm">During ${esc(c.name || 'your class')}</span>` : ''}</p>
  <div class="lk">${url ? `<a href="${url}" target="_blank" rel="noopener">${ic('external-link')}Event page</a>` : ''}${rsvp && rsvp !== url ? `<a href="${rsvp}" target="_blank" rel="noopener">${ic('ticket')}Sign up</a>` : ''}<button type="button" data-act="calendar" data-id="${esc(e.id)}">${ic('calendar-plus')}Add to calendar</button><button type="button" data-act="shareevent" data-id="${esc(e.id)}">${ic('share-2')}Share</button>${p ? `<button type="button" data-act="onmap" data-id="${esc(e.id)}">${ic('map-pin')}Map</button>` : ''}<button type="button" data-act="went" data-id="${esc(e.id)}">${ic('check')}I went</button><button type="button" data-act="report" ${attrs({ place: e.title })}>${ic('megaphone')}Update it</button>${e.mine ? `<button type="button" data-act="delspot" data-id="${esc(e.id)}">${ic('trash-2')}Remove</button>` : ''}</div></div></article>`;
}
const reportCard = r => `<article class="rep"><div><b>${KINDS[r.kind]}</b><p>${esc(r.place)}${r.about ? `. ${esc(r.about)}` : ''}</p><small>Student report, ${ago(r.at)}. ${r.yes ? `Confirmed by ${r.yes}` : 'Not confirmed yet'}</small></div>${safeUrl(r.url) ? `<a class="btn quiet sm" href="${safeUrl(r.url)}" target="_blank" rel="noopener">Confirm or correct</a>` : ''}</article>`;

export const reportList = () => S.reports.length ? `<section class="reps"><h2>From students right now</h2>${S.reports.map(reportCard).join('')}</section>` : '';
export function eventList() {
  const u = school(), l = filtered(), any = (S.events?.length || 0) + spots().length;
  if (S.eventState === 'loading' && !l.length) return `<div class="note"><span class="spin"></span><p>Checking ${esc(u.short)} events</p></div>`;
  if (l.length) return l.slice(0, 80).map(ticket).join('');
  if (S.eventState === 'error') return note('Couldn’t reach the event list. Check your connection.', btn('reloadevents', 'Try again', { cls: 'sm' }));
  if (any) return empty('doughnut', 'Nothing matches those filters', 'Turn one off to see more.', btn('nofilters', 'Clear filters', { cls: 'go' }));
  if (!live(u.events)) return empty('doughnut', `${u.short}’s events aren’t connected yet`, 'Add food you spot, or help connect the school’s calendar on GitHub.', btn('helpschool', 'Help connect it', { cls: 'go' }));
  return empty('doughnut', 'No food events posted right now', `myEats reads ${u.short}’s public event list every few hours. Breaks are usually quiet.`);
}
export function discoverView() {
  const u = school(), srcs = (u.events?.sources || []), at = S.status?.universities?.[u.id]?.events?.lastSuccess;
  return `<div class="topline"><div><h1>Free food</h1><h2 class="vh">Events</h2><p>Your campus has food. You just have to find it.</p></div><div class="acts">${btn('report', 'I found food', { icon: 'plus', cls: 'go' })}${S.here ? '' : btn('locate', 'Use my location', { icon: 'locate-fixed' })}</div></div>
  <div class="filters">${chips('fwhen', [['all', 'Any day'], ['today', 'Today'], ['tomorrow', 'Tomorrow'], ['week', 'This week']], F.when, 'Day')}${chips('fonly', [['free', 'Free for sure'], ['open', 'Open to everyone'], ['near', 'Short walk'], ['rsvp', 'Needs sign-up']], F.only, 'Only show')}
  <div class="tools two">${pick('ffood', 'Food', FOODS, F.food)}${pick('fmeal', 'Meal', [['any', 'Any time'], ['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner']], F.meal)}</div></div>
  <div id="reports">${reportList()}</div><div class="ticks" id="ticks">${eventList()}</div>
  ${srcs.length ? `<p class="mute src">From ${srcs.map(s => `<a href="${safeUrl(s.page || s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join(' and ')}${at ? `, checked ${ago(Date.parse(at))}` : ''}. Food is spotted by the words in each listing, so check the event page before you go.</p>` : ''}`;
}
const pick = (id, label, list, on) => `<label class="sel">${label}<select id="${id}">${list.map(([k, n]) => `<option value="${k}" ${k === on ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
