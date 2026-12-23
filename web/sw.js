// Keeps myEats opening with no signal. Fresh files win whenever there is a connection.
const VERSION = '__VERSION__', SHELL = 'myeats-shell-' + VERSION, DATA = 'myeats-data', KEEP = [SHELL, DATA, 'myeats-alerts'];
const FILES = __FILES__;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('myeats-') && !KEEP.includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const data = u.pathname.includes('/data/'), box = data ? DATA : SHELL, key = u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(box).then(x => x.put(key, c)); } return r; }).catch(async () => (await caches.match(key)) || (e.request.mode === 'navigate' ? caches.match(new URL('./', location).href) : Response.error())));
});
self.addEventListener('notificationclick', e => { e.notification.close(); const url = new URL('./#' + (e.notification.data?.to || 'plate'), location).href; e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].navigate(url).then(c => c.focus()) : self.clients.openWindow(url))); });

/* Runs now and then for the installed Android app. It only reads the picked school's own files. */
self.addEventListener('periodicsync', e => { if (e.tag === 'food') e.waitUntil(look()); });
async function look() {
  const box = await caches.open('myeats-alerts'), c = await box.match('config').then(r => r?.json()); if (!c?.id) return;
  const get = p => fetch(`data/${c.id}/${p}`).then(r => r.ok ? r.json() : null).then(d => d?.university === c.id ? d : null).catch(() => null), day = new Intl.DateTimeFormat('en-CA', { timeZone: c.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), out = [];
  if (c.alerts.includes('soon')) for (const v of (await get('events.json'))?.events || []) if (v.start > Date.now() && v.start - Date.now() < 72e5) out.push([`soon:${v.id}`, `Food soon: ${v.title}`, v.place || '', 'discover']);
  if (c.alerts.includes('favorites') && c.favorites.length) for (const h of (await get(`menus/${day}.json`))?.halls || []) for (const [m, l] of Object.entries(h.meals)) for (const i of l) if (c.favorites.includes(i.name.toLowerCase())) out.push([`fav:${day}:${i.name.toLowerCase()}`, `${i.name} is out today`, `${h.name}, ${m}`, 'campus']);
  const fresh = out.filter(([id]) => !c.seen.includes(id)).slice(0, 3); for (const [id, title, body, to] of fresh) await self.registration.showNotification(title, { body, tag: id, icon: 'icon-192.png', data: { to } });
  c.seen = [...c.seen, ...fresh.map(f => f[0])].slice(-300); await box.put('config', new Response(JSON.stringify(c)));
}
