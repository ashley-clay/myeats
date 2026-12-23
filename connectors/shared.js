// Small tools every connector uses: clean text, times and one common shape for a dish.
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', eacute: 'é', egrave: 'è', ntilde: 'ñ', ccedil: 'ç', iacute: 'í', oacute: 'ó', uacute: 'ú', aacute: 'á', reg: '', trade: '', hellip: '...' };
export const decode = s => String(s ?? '').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
export const plain = html => decode(decode(String(html ?? '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr)>/gi, '. ').replace(/<[^>]+>/g, ' '))).replace(/\s+/g, ' ').replace(/(\s*\.\s*){2,}/g, '. ').replace(/([!?:,])\s*\.\s/g, '$1 ').replace(/^[\s.]+|(?:\s+\.)?\s*$/g, '').trim();
export const number = v => { const m = String(v ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? Math.round(+m[0]) : null; };
/* "7:30 a.m.", "07:30", "5 PM" to minutes after midnight. */
export function minutes(s) { const m = String(s).match(/(\d{1,2})(?::(\d\d))?\s*([ap])?/i); if (!m) return null; let h = +m[1] % (m[3] ? 12 : 24); if (/p/i.test(m[3] || '')) h += 12; return h * 60 + +(m[2] || 0); }
/* Every school names meals its own way. The app shows three. Late meals sit with the closest one. */
export function mealOf(name) {
  const n = String(name).toLowerCase(); if (/grab|express|snack|daily menu/.test(n)) return null;
  if (/brunch/.test(n)) return 'lunch'; if (/breakfast/.test(n)) return 'breakfast'; if (/lunch|midday|afternoon|\blnb\b/.test(n)) return 'lunch'; if (/dinner|supper|late night|evening|tonight/.test(n)) return 'dinner'; return null;
}
const ALLERGY = [['peanuts', /peanut/], ['tree nuts', /tree ?nut|coconut|(^|\s)nuts?\b/], ['milk', /milk|dairy/], ['eggs', /\beggs?\b/], ['soy', /\bsoy/], ['wheat', /wheat|gluten(?!.?free)/], ['shellfish', /shellfish|crustacean/], ['fish', /(^|[^l])fish/], ['sesame', /sesame/]];
const DIET = [['vegan', /vegan/], ['vegetarian', /vegetarian/], ['halal', /halal/], ['kosher', /kosher/], ['gluten-free', /gluten.?free|without gluten|avoiding gluten/]];
/* Turns a school's own labels ("Contains Dairy", "Tree Nut", "Vegan Option") into the app's words. */
export function labels(list) {
  const allergens = new Set, tags = new Set;
  for (const raw of list) { const s = decode(raw).toLowerCase().trim(); if (!s) continue; const diet = DIET.filter(([, r]) => r.test(s)); if (diet.length) { diet.forEach(d => tags.add(d[0])); continue; } if (/pork/.test(s)) allergens.add('pork'); for (const [k, r] of ALLERGY) if (k === 'tree nuts' ? r.test(s.replace(/peanuts?/g, '')) : r.test(s)) allergens.add(k); }
  if (tags.has('vegan')) tags.add('vegetarian'); return { allergens: [...allergens], tags: [...tags] };
}
/* cal, pro, carb and fat stay null when a school doesn't post them. The app then says the numbers are estimates. */
export function dish({ name, station = '', cal = null, pro = null, carb = null, fat = null, serving = '', desc = '', ingredients = '', marks = [], tagged = false, marked = false }) {
  const n = plain(name).replace(/\s*\((v|vgn|vg|gf)\)\s*$/i, '').trim(); if (!n) return null;
  const x = labels(marks), out = { name: n, station: plain(station).replace(/^[\s\-@]+|[\s\-]+$/g, '').replace(/^\w/, c => c.toUpperCase()) }, extra = { serving: plain(serving), desc: plain(desc).slice(0, 240), ingredients: plain(ingredients).slice(0, 900) };
  if (cal != null && !(cal === 0 && !pro && !carb && !fat)) Object.assign(out, { cal, pro, carb, fat });
  for (const [k, v] of Object.entries(extra)) if (v) out[k] = v;
  if (x.allergens.length) out.allergens = x.allergens; if (x.tags.length) out.tags = x.tags; if (tagged) out.tagged = true; if (marked) out.marked = true; return out;
}
export const slug = s => plain(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* Collects dishes for one hall and drops repeats within a meal. */
export function hall(name, extra = {}) {
  const h = { id: slug(name), name: plain(name), hours: [], ...extra, meals: {} };
  return { h, add(meal, item) { if (!meal || !item) return; const l = h.meals[meal] ||= []; if (!l.some(i => i.name === item.name)) l.push(item); }, open(label, start, end) { if (start == null || end == null) return; h.hours.push({ name: label, start, end: end <= start ? end + 1440 : end }); }, get empty() { return !Object.values(h.meals).some(l => l.length); } };
}
/* A date and time on the campus clock, as milliseconds. */
export function localTime(text, timeZone) {
  const m = String(text).match(/(\d{4})-?(\d\d)-?(\d\d)(?:[T ]?(\d\d):?(\d\d))?/); if (!m) return NaN; const guess = Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  const off = t => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(t)).map(x => [x.type, x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t; };
  return guess - off(guess - off(guess));
}
