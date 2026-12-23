// Everything a student saves lives in this browser, under "myeats2.". School data is kept apart by school id.
const PRE = 'myeats2.';
export const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(PRE + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(PRE + key, JSON.stringify(value)); return true; } catch { return false; } },
  del(key) { try { localStorage.removeItem(PRE + key); } catch { /* storage is off */ } },
  keys() { try { return Object.keys(localStorage).filter(k => k.startsWith(PRE)).map(k => k.slice(PRE.length)); } catch { return []; } },
  /* A plain copy of everything, for "Export my data". */
  dump() { return Object.fromEntries(this.keys().map(k => [k, this.get(k, null)])); },
  load(data) { for (const [k, v] of Object.entries(data || {})) if (/^[\w.:-]{1,120}$/.test(k)) this.set(k, v); },
  wipe() { for (const k of this.keys()) this.del(k); }
};
/* Drop old menus and plates so storage never fills up. Logs stay until the student deletes them. */
export function tidy(today) { for (const k of store.keys()) { const m = k.match(/^u\..+\.(menu|plates)\.(\d{4}-\d\d-\d\d)$/); if (m && m[2] < today) store.del(k); } }
