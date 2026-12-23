// Every request the collector makes goes through here: it says who it is, follows robots.txt, and takes its time.
import { parseRobots, allowed } from './robots.js';
export const AGENT = 'myEatsBot/1.0 (+https://github.com/ashley-clay/myeats)';
const robots = new Map, last = new Map, queue = new Map, wait = ms => new Promise(r => setTimeout(r, ms));
export class NotAllowed extends Error {}

const raw = (url, o = {}) => fetch(url, { redirect: 'follow', ...o, headers: { 'user-agent': AGENT, ...o.headers }, signal: AbortSignal.timeout(o.timeout || 30000) });
async function rules(origin) {
  if (!robots.has(origin)) robots.set(origin, raw(origin + '/robots.txt').then(async r => {
    if (r.status >= 500 || r.status === 429) throw new NotAllowed(`${origin} robots.txt answered ${r.status}`); // the standard says: stay out for now
    const t = r.ok ? await r.text() : ''; return parseRobots(/^\s*</.test(t) ? '' : t);
  }).catch(e => { robots.delete(origin); throw e; }));
  return robots.get(origin);
}
/* One request at a time for each site, at least a second apart (longer if the site asks for it). */
export async function get(url, o = {}) {
  const { origin } = new URL(url), before = queue.get(origin) || Promise.resolve();
  const run = before.catch(() => {}).then(async () => {
    const r = await rules(origin); if (!allowed(r, url)) throw new NotAllowed(`robots.txt asks us not to read ${url}`);
    const gap = Math.max(1000, Math.min(r.delay, 30) * 1000) - (Date.now() - (last.get(origin) || 0)); if (gap > 0) await wait(gap);
    const res = await raw(url, o); last.set(origin, Date.now());
    if (new URL(res.url).origin !== origin && !allowed(await rules(new URL(res.url).origin), res.url)) throw new NotAllowed(`robots.txt asks us not to read ${res.url}`);
    if (!res.ok) throw new Error(`${url} answered ${res.status}`); return res;
  });
  queue.set(origin, run); return run;
}
export const getText = (url, o) => get(url, o).then(r => r.text());
export const getJson = async (url, o) => JSON.parse((await getText(url, { ...o, headers: { accept: 'application/json', ...o?.headers } })).replace(/^\uFEFF/, ''));
