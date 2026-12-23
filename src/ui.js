// Small shared pieces of interface: escaping, icons, food pictures, the bottom sheet and the toast.
import { animate } from 'motion';
import { DragGesture } from '@use-gesture/vanilla';
import * as stage from './scene/stage.js';
import { modelOf } from './scene/food3d.js';
import ICONS from './data/icons.json';

export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u || '') ? esc(u) : '';
export const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
export const art = (kind, cls = '') => `<img class="art ${cls}" src="food/${modelOf(kind)}.webp" alt="" width="100" height="100" draggable="false" loading="lazy">`;
export const num = v => Math.max(0, Math.round(+v || 0)), fmt = n => Math.round(n).toLocaleString('en-US');
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const btn = (act, label, { icon = '', cls = 'quiet', data = {}, off = false } = {}) => `<button type="button" class="btn ${cls}" data-act="${act}" ${attrs(data)} ${off ? 'disabled' : ''}>${icon ? ic(icon) : ''}${esc(label)}</button>`;
export const attrs = data => Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
export const seg = (act, list, on, label, cls = '') => `<div class="seg ${cls}" role="group" aria-label="${esc(label)}">${list.map(([k, n, off]) => `<button type="button" data-act="${act}" data-k="${esc(k)}" aria-pressed="${k === on}" ${off ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</div>`;
export const chips = (act, list, on, label) => `<div class="chips" role="group" aria-label="${esc(label)}">${list.map(([k, n]) => `<button type="button" data-act="${act}" data-k="${esc(k)}" aria-pressed="${Array.isArray(on) ? on.includes(k) : k === on}">${esc(n)}</button>`).join('')}</div>`;
export const note = (html, action = '') => `<div class="note"><p>${html}</p>${action}</div>`;
export const empty = (kind, title, text, action = '') => `<div class="empty">${art(kind, 'big')}<h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;

let toastTimer;
export function toast(text, undo) {
  const e = $('#toast'); e.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Undo</button>' : ''}`; e.classList.add('on');
  if (undo) e.lastChild.onclick = () => { undo(); e.classList.remove('on'); };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), undo ? 5500 : 2800);
}

export const sheet = () => $('#sheet');
export function openSheet(html, label) {
  const d = sheet(); d.innerHTML = `<div class="sh" tabindex="-1" autofocus><button type="button" class="ib close" data-act="close" aria-label="Close">${ic('x')}</button>${html}</div>`;
  d.setAttribute('aria-label', label); if (!d.open) d.showModal(); spinner(); d.scrollTop = 0;
  if (!calm.matches) animate(d.firstChild, { y: [40, 0], opacity: [0, 1] }, { duration: .32, ease: [.2, .8, .2, 1] });
}
export const closeSheet = () => { if (sheet().open) sheet().close(); };
export const turntable = item => `<div class="turn" data-kind="${esc(item.kind)}">${stage.ok() ? '<small>Drag to turn it</small>' : art(item.kind, 'big')}</div>`;
let spin = null;
function spinner() {
  spin?.destroy(); spin = null; const t = $('.turn'); if (!t || !stage.ok()) return;
  stage.one(t.dataset.kind); stage.mount(t, 'one');
  spin = new DragGesture(t, ({ velocity: [vx, vy], direction: [dx], delta: [x, y] }) => stage.turnOne(x * .06 + vx * dx * .3, y * .008), { pointer: { touch: true } });
}
/* When a sheet closes, the one 3D canvas goes back to the page behind it. */
export function wireSheet() {
  sheet().addEventListener('close', e => {
    if (e.target.open) return; spin?.destroy(); spin = null;
    if ($('.turn')) { const home = $('#scene') || $('.hello'); home ? stage.mount(home, home.id === 'scene' ? 'meal' : 'story') : stage.stop(); }
    stage.doneOne(); e.target.innerHTML = '';
  });
}
export async function shareText(text, url) {
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share(url ? { text, url } : { text });
    else { await navigator.clipboard.writeText(url ? `${text} ${url}` : text); toast('Copied. Paste it to a friend.'); }
    return true;
  } catch (e) { if (e.name !== 'AbortError') toast('Couldn’t share from here'); return false; }
}
export function download(name, text, type = 'application/json') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
