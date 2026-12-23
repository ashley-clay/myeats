// What a friend sees when they open a shared link. Works before they pick a school and never touches their own plate.
import { S, mealName, put, favs, sid } from '../state.js';
import { esc, art, btn, openSheet, num, ic } from '../ui.js';
import { fill } from '../../recommendations/kinds.js';
import { byId } from '../data/universities.js';
import { STAMPS } from '../../recommendations/insights.js';
import { stampGrid } from './food.js';
import { KINDS } from '../data/reports.js';
import { ago } from '../core/dates.js';

const at = (ms, z) => ms ? new Date(ms).toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: z }) : '';
export let got = null;
export function openShared(link) {
  got = link; const u = byId(link.university), who = link.from || 'A friend', where = u?.name || 'their school', mine = S.P.ready && sid() === link.university, start = S.P.ready ? '' : btn('close', 'Set up my own myEats', { cls: 'go' });
  if (link.type === 'plate') { const l = link.items.map(i => ({ ...fill(i), slot: i.slot })), cal = l.reduce((a, i) => a + num(i.cal) * i.n, 0), has = link.items.some(i => i.cal != null);
    return openSheet(`<h2>${esc(who)}’s ${link.meal} plate</h2><p class="mute">${esc(link.hall)}, ${esc(where)}</p><div class="mini wide">${l.map(i => art(i.kind)).join('')}</div><ul class="rows">${l.map(i => `<li>${art(i.kind, 'sm')}<div><b>${esc(i.name)}${i.n > 1 ? ' x' + i.n : ''}</b></div></li>`).join('')}</ul>${has && S.P.numbers ? `<p class="mute">About ${cal} calories</p>` : ''}<div class="acts">${mine ? btn('takeplate', `Put it on my ${link.meal} plate`, { cls: 'go' }) : start}</div>`, 'Shared plate'); }
  if (link.type === 'meet') return openSheet(`<h2>${esc(who)} wants to eat with you</h2><p><b>${esc(link.hall)}</b></p><p>${esc(at(link.when, u?.timezone))}</p>${link.note ? `<p>“${esc(link.note)}”</p>` : ''}<p class="mute">${esc(where)}</p><div class="acts">${btn('imin', 'I’m in', { cls: 'go' })}${btn('calendar', 'Add to calendar', { icon: 'calendar-plus', data: { id: 'shared' } })}${start}</div>`, 'Invite to eat');
  if (link.type === 'event') return openSheet(`<h2>${esc(link.title)}</h2><p>${esc(at(link.when, u?.timezone))}</p><p>${esc(link.place)}</p><p class="mute">Food event at ${esc(where)}, sent by ${esc(who)}</p><div class="acts">${mine ? btn('findevent', 'See the details', { cls: 'go', data: { id: link.id } }) : start}${btn('calendar', 'Add to calendar', { icon: 'calendar-plus', data: { id: 'shared' } })}</div>`, 'Shared event');
  if (link.type === 'taste') { const my = favs().map(f => f.name), both = link.foods.filter(f => my.some(m => m.toLowerCase() === f.toLowerCase())), rest = link.foods.filter(f => !both.includes(f)), ul = l => `<ul class="rows">${l.map(n => `<li>${art(fill({ name: n }).kind, 'sm')}<div><b>${esc(n)}</b></div></li>`).join('')}</ul>`;
    return openSheet(`<h2>You and ${esc(who)}</h2>${both.length ? `<h3>You both love</h3>${ul(both)}` : `<p class="mute">${my.length ? 'No matches yet. More for each of you.' : 'Add your own favorites to see what you share.'}</p>`}${rest.length ? `<h3>${esc(who)} also loves</h3>${ul(rest)}` : ''}<div class="acts">${start}</div>`, 'Compare favorites'); }
  if (link.type === 'passport') return openSheet(`<h2>${esc(who)}’s food passport</h2><p class="mute">${esc(where)}</p>${stampGrid(STAMPS.filter(s => link.stamps.includes(s.id)).map(s => ({ ...s, got: true })))}<div class="acts">${start}</div>`, 'Shared passport');
  if (link.type === 'report' && KINDS[link.kind]) return openSheet(`<h2>${KINDS[link.kind]}</h2><p><b>${esc(link.place)}</b></p>${link.about ? `<p>${esc(link.about)}</p>` : ''}<p class="mute">Sent by ${esc(who)} at ${esc(where)}, ${ago(link.at)}. Not checked by the school.</p><div class="acts">${start}</div>`, 'Food report');
}
