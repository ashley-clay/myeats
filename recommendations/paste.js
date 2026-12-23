// Reads a menu a student pasted from any dining page.
export function parsePasted(text) {
  const meals = { breakfast: [], lunch: [], dinner: [] }; let meal = null, station = '', any = false;
  for (let line of String(text).split(/\r?\n/)) {
    line = line.replace(/^[\s•*·\-–|]+/, '').trim(); if (!line) continue;
    const low = line.toLowerCase().replace(/[^a-z ]/g, '').trim();
    if (/^(breakfast|brunch|lunch|dinner|supper|late night)( menu| hours.*)?$/.test(low)) { meal = /break/.test(low) ? ['breakfast'] : /brunch/.test(low) ? ['breakfast', 'lunch'] : /lunch/.test(low) ? ['lunch'] : ['dinner']; station = ''; continue; }
    if (/:$/.test(line) || (/\b(station|grill|bar|kitchen|corner|line|bakery|deli)$/i.test(line) && line.length < 30 && !/\d/.test(line))) { station = line.replace(/:$/, ''); continue; }
    if (/^(menu|hours|today|nutrition|allergen|closed|open|\d+(:\d+)? ?(am|pm)).*/i.test(line) && line.length < 40) continue;
    const c = line.match(/(\d{1,4})\s*(?:cal|kcal|calories)\b/i), parts = c ? [line.replace(/[\s,(|-]*\d{1,4}\s*(?:cal|kcal|calories)\b.*$/i, '')] : line.split(/,(?! and)|;/);
    for (let n of parts) { n = n.replace(/\s+/g, ' ').trim(); if (n.length < 3 || n.length > 70 || !/[a-z]/i.test(n)) continue;
      const it = { name: n, station, tags: [], allergens: [], tagged: false }; if (c) Object.assign(it, { cal: +c[1], pro: null });
      any = true; for (const m of meal || ['breakfast', 'lunch', 'dinner']) if (!meals[m].some(x => x.name === n)) meals[m].push(it); }
  }
  return any ? meals : null;
}
