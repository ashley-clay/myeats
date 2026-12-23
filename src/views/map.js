// The food map. Loaded only when someone opens it.
import L from 'leaflet';
import { S, school, halls } from '../state.js';
import { esc, ic, safeUrl } from '../ui.js';
import { C, hallSpot, openState } from './campus.js';
import { origin, placeOf, spots } from './discover.js';
import { miles, walk, directions } from '../core/geo.js';
import { dayWord, clock } from '../core/dates.js';
import { KINDS } from '../data/reports.js';

const ICON = { hall: 'utensils', restaurant: 'sandwich', cafe: 'coffee', truck: 'truck', event: 'ticket', report: 'megaphone' };
let map = null, layer = null;
export function points() {
  const out = [], z = school().timezone, taken = new Set;
  for (const h of halls()) { const p = hallSpot(h); if (p?.lat != null) { taken.add(p.id); out.push({ type: 'hall', name: h.name, lat: p.lat, lon: p.lon, line: openState(h).text }); } }
  for (const p of S.places || []) if (!taken.has(p.id)) out.push({ type: p.type, name: p.name, lat: p.lat, lon: p.lon, line: [p.cuisine, p.hours].filter(Boolean).join('. '), url: p.url, id: p.id });
  for (const e of [...(S.events || []), ...spots()]) { const p = e.end > Date.now() && placeOf(e); if (p) out.push({ type: 'event', name: e.title, lat: p.lat, lon: p.lon, line: `${dayWord(e.start, z)}, ${clock(e.start, z)}. ${e.place || ''}`, url: e.url, id: e.id }); }
  for (const r of S.reports) { const p = placeOf(r); if (p) out.push({ type: 'report', name: KINDS[r.kind], lat: p.lat, lon: p.lon, line: r.place, url: r.url }); }
  return out;
}
export function draw(focus) {
  const el = document.querySelector('#map'); if (!el) return; const c = school().location;
  if (!c) { el.innerHTML = '<p class="mute">This school has no map yet.</p>'; return; }
  if (map?.getContainer() !== el) {
    map?.remove(); map = L.map(el, { scrollWheelZoom: false, zoomControl: false }).setView([c.lat, c.lon], 15); L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map); layer = L.layerGroup().addTo(map);
    map.on('focus', () => map.scrollWheelZoom.enable()); map.on('blur', () => map.scrollWheelZoom.disable());
  }
  layer.clearLayers(); const o = origin(), q = C.find.trim().toLowerCase();
  const list = points().filter(p => C.types.includes(p.type) && (!q || p.name.toLowerCase().includes(q))).map(p => ({ ...p, d: o ? miles(o, p) : 0 })).sort((a, b) => a.d - b.d);
  const pop = p => `<b>${esc(p.name)}</b>${p.line ? `<p>${esc(p.line)}</p>` : ''}<p>${walk(p.d)}${S.here ? '' : ' from mid-campus'}</p><a href="${esc(directions(p))}" target="_blank" rel="noopener">Walk there</a>${safeUrl(p.url) ? ` <a href="${safeUrl(p.url)}" target="_blank" rel="noopener">More</a>` : ''}${p.type === 'event' || p.type === 'report' ? '' : ` <button type="button" data-act="visited" data-type="${p.type}" data-name="${esc(p.name)}">I ate here</button>`}`;
  for (const p of list) { p.m = L.marker([p.lat, p.lon], { title: p.name, alt: p.name, icon: L.divIcon({ className: `pin-m m-${p.type}`, html: ic(ICON[p.type]), iconSize: [38, 38], iconAnchor: [19, 19] }) }).bindPopup(pop(p)).addTo(layer); if (focus && p.id === focus) { map.setView([p.lat, p.lon], 17); p.m.openPopup(); } }
  if (S.here) L.circleMarker([S.here.lat, S.here.lon], { radius: 9, color: '#fff', weight: 3, fillColor: '#1c6fe0', fillOpacity: 1 }).bindPopup('You are here').addTo(layer);
  if (q && list[0]) map.setView([list[0].lat, list[0].lon], 17);
  document.querySelector('#mapside').innerHTML = list.length ? `<ul class="rows two near">${list.slice(0, 14).map(p => `<li><button type="button" class="rowb" data-act="mapto" data-lat="${p.lat}" data-lon="${p.lon}"><span class="pin-m m-${p.type}">${ic(ICON[p.type])}</span><div><b>${esc(p.name)}</b><small>${walk(p.d)}${p.line ? ` · ${esc(p.line)}` : ''}</small></div></button></li>`).join('')}</ul>` : '<p class="mute src">Nothing to show with these choices yet.</p>';
}
export const goTo = (lat, lon) => { map?.setView([lat, lon], 18); layer?.eachLayer(m => { const p = m.getLatLng?.(); if (p && p.lat === lat && p.lng === lon) m.openPopup?.(); }); document.querySelector('#map')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
