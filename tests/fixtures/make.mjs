// Two made-up schools for tests, with dates that are always "today". Nothing here ships with the real app.
// Every name carries the school's own word (NORTHTEST or SOUTHTEST), so a mix-up between schools is easy to spot.
import fs from 'node:fs'; import path from 'node:path';
import { dayKey, addDays } from '../../src/core/dates.js';
const dir = path.resolve(import.meta.dirname, 'data');
const SCHOOLS = [
  { id: 'test-north', word: 'Northtest', tz: 'America/Chicago', lat: 40, lon: -90, halls: ['Pine Commons', 'Lake House Dining'] },
  { id: 'test-south', word: 'Southtest', tz: 'America/New_York', lat: 33, lon: -84, halls: ['Magnolia Dining Hall'] }
];
const F = (name, station, cal, pro, carb, fat, allergens = [], tags = []) => ({ name, station, cal, pro, carb, fat, serving: '1 each', allergens, tags, tagged: true, marked: true, ingredients: '' });
const FOOD = w => ({
  breakfast: [F(`${w} Buttermilk Pancakes`, 'Griddle', 340, 9, 58, 8, ['milk', 'eggs', 'wheat'], ['vegetarian']), F('Turkey Bacon', 'Griddle', 90, 8, 1, 6), F('Scrambled Eggs', 'Griddle', 150, 12, 2, 10, ['eggs'], ['vegetarian']), F('Tofu Scramble', 'Garden', 180, 15, 8, 10, ['soy'], ['vegan', 'vegetarian']), F('Fresh Strawberries', 'Fruit bar', 45, 1, 11, 0, [], ['vegan', 'vegetarian']), F('Hash Browns', 'Griddle', 190, 2, 25, 9, [], ['vegan', 'vegetarian']), F('Orange Juice', 'Drinks', 110, 1, 26, 0, [], ['vegan', 'vegetarian'])],
  lunch: [F(`${w} Cheeseburger`, 'Grill', 520, 30, 38, 27, ['milk', 'wheat']), F('Black Bean Burrito', 'Global', 480, 18, 72, 14, ['wheat'], ['vegan', 'vegetarian']), F('Peanut Noodles', 'Global', 430, 13, 60, 16, ['peanuts', 'wheat', 'soy'], ['vegan', 'vegetarian']), F('French Fries', 'Grill', 300, 4, 39, 14, [], ['vegan', 'vegetarian']), F('Garden Salad', 'Salad bar', 90, 3, 10, 5, [], ['vegan', 'vegetarian']), F('Tomato Soup', 'Soup', 140, 4, 20, 5, ['milk'], ['vegetarian']), F('Chocolate Chip Cookie', 'Bakery', 210, 2, 28, 10, ['milk', 'eggs', 'wheat'], ['vegetarian']), F('Watermelon', 'Fruit bar', 45, 1, 11, 0, [], ['vegan', 'vegetarian'])],
  dinner: [F(`${w} Roast Chicken`, 'Home', 320, 38, 4, 16, [], ['halal']), F('Baked Salmon', 'Home', 280, 30, 2, 16, ['fish']), F('Vegetable Curry', 'Global', 340, 9, 48, 13, ['coconut'], ['vegan', 'vegetarian']), F('Jasmine Rice', 'Global', 200, 4, 44, 1, [], ['vegan', 'vegetarian']), F('Steamed Broccoli', 'Home', 55, 4, 9, 1, [], ['vegan', 'vegetarian']), F('Mashed Potatoes', 'Home', 210, 4, 33, 7, ['milk'], ['vegetarian']), F('Apple Pie', 'Bakery', 310, 3, 44, 14, ['wheat', 'milk'], ['vegetarian'])]
});
const put = (f, d) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), JSON.stringify(d)); };
export function make(now = Date.now()) {
  fs.rmSync(dir, { recursive: true, force: true }); const status = { builtAt: new Date(now).toISOString(), universities: {} }, h = 36e5;
  for (const s of SCHOOLS) {
    const today = dayKey(new Date(now), s.tz), days = [...Array(7)].map((_, i) => addDays(today, i)), at = new Date(now).toISOString();
    for (const [i, date] of days.entries()) put(`${s.id}/menus/${date}.json`, { university: s.id, date, source: { name: 'Test menu', url: `https://${s.id}.example/menu` }, fetchedAt: at, halls: s.halls.map((name, n) => { const meals = FOOD(s.word); if ((i + n) % 2) meals.lunch = meals.lunch.slice(1); return { id: name.toLowerCase().replace(/ /g, '-'), name: `${s.word} ${name}`, lat: s.lat + n * .003, lon: s.lon + n * .003, hours: [{ name: 'Breakfast', start: 420, end: 600 }, { name: 'Lunch', start: 660, end: 870 }, { name: 'Dinner', start: 1020, end: 1230 }], meals }; }) });
    const ev = (n, title, hours, x) => ({ id: `${s.id}-${n}`, title, host: `${s.word} Student Union`, start: now + hours * h, end: now + (hours + 2) * h, allDay: false, place: `${s.word} Quad`, lat: s.lat + .002, lon: s.lon - .002, registration: false, url: `https://${s.id}.example/events/${n}`, rsvp: '', open: '', kinds: [], ...x });
    put(`${s.id}/events.json`, { university: s.id, fetchedAt: at, events: [ev(1, `${s.word} Pizza Social`, 1, { food: 'Free pizza for everyone', kinds: ['pizza'], free: 'confirmed', open: 'everyone' }), ev(2, 'Study Break with Snacks', 26, { food: 'Snacks provided', kinds: ['snack'], free: 'offered', open: 'students', registration: true, rsvp: `https://${s.id}.example/rsvp/2` }), ev(3, 'Culture Night Dinner', 50, { food: 'Tickets include dinner', kinds: ['meal'], free: 'paid' })] });
    put(`${s.id}/places.json`, { university: s.id, fetchedAt: at, places: [{ id: 'n1', name: `${s.word} Coffee`, type: 'cafe', lat: s.lat - .002, lon: s.lon + .001, hours: 'Mo-Fr 07:00-18:00', cuisine: 'coffee_shop', url: '' }, { id: 'n2', name: `${s.word} Tacos`, type: 'restaurant', lat: s.lat + .001, lon: s.lon + .004, hours: '', cuisine: 'mexican', url: '' }, { id: 'n3', name: `${s.word} Falafel Truck`, type: 'truck', lat: s.lat - .001, lon: s.lon - .003, hours: '', cuisine: 'falafel', url: '' }] });
    status.universities[s.id] = { dining: { status: 'verified', lastSuccess: at, days }, events: { lastSuccess: at }, places: { count: 3 } };
  }
  put('status.json', status);
}
if (process.argv[1] === import.meta.filename) make();
