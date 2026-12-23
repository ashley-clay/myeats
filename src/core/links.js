// Friends share with ordinary links. The whole message sits after the #, which browsers never send to a server.
const enc = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const text = (v, n) => String(v ?? '').slice(0, n), count = v => Math.max(0, Math.min(5000, Math.round(+v || 0)));

export const makeLink = (type, data) => `${location.origin}${location.pathname}#s=${enc({ t: type, ...data })}`;
/* A link can be written by anyone, so every field is checked and cut to size before use. */
export function readLink(hash) {
  const m = String(hash).match(/^#s=([\w-]{8,6000})$/); if (!m) return null;
  let d; try { d = dec(m[1]); } catch { return null; }
  if (!d || typeof d !== 'object' || !/^[a-z0-9-]{1,40}$/.test(d.u || '')) return null;
  const base = { type: d.t, university: d.u, from: text(d.f, 24) };
  if (d.t === 'plate' && Array.isArray(d.i)) return { ...base, hall: text(d.h, 80), meal: ['breakfast', 'lunch', 'dinner'].includes(d.m) ? d.m : 'lunch', items: d.i.slice(0, 5).filter(Array.isArray).map(([slot, name, n, cal, pro]) => ({ slot: ['main', 's1', 's2', 's3', 'cup'].includes(slot) ? slot : 'main', name: text(name, 90), n: Math.max(1, Math.min(6, +n || 1)), ...(cal == null ? {} : { cal: count(cal), pro: count(pro) }) })) };
  if (d.t === 'meet') return { ...base, hall: text(d.h, 80), when: +d.w || 0, note: text(d.n, 120) };
  if (d.t === 'event') return { ...base, id: text(d.i, 60), title: text(d.n, 140), when: +d.w || 0, place: text(d.p, 120) };
  if (d.t === 'taste' && Array.isArray(d.i)) return { ...base, foods: d.i.slice(0, 40).map(x => text(x, 80)).filter(Boolean) };
  if (d.t === 'passport' && Array.isArray(d.i)) return { ...base, stamps: d.i.slice(0, 20).map(x => text(x, 20)) };
  if (d.t === 'report') return { ...base, kind: text(d.k, 12), place: text(d.p, 120), about: text(d.a, 200), at: +d.w || 0 };
  return null;
}
