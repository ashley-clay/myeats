// "Never represent unconfirmed food as free." The lines are written for these tests, in the style of real listings.
import test from 'node:test'; import assert from 'node:assert/strict';
import { foodIn, openTo } from '../../connectors/food-words.js'; import { foodEvents } from '../../collector/school.js';
const label = (t, x = '') => foodIn(t, x)?.free || 'none';
const CASES = [
  ['confirmed', 'Finals Study Break', 'Stop by for free pizza and a puzzle.'], ['confirmed', 'Welcome Back', 'Complimentary breakfast in the lobby.'], ['confirmed', 'Club Night', 'Free food!'],
  ['offered', 'Research Talk', 'Lunch will be provided.'], ['offered', 'Pizza with Professors'], ['offered', 'Open House', 'Light refreshments will be served.'], ['offered', 'Community Dinner'],
  ['paid', 'Winter Gala', 'Dinner will be served. Tickets cost $40.'], ['paid', 'Bake Night', 'Cookies provided. Food will be available for purchase too.'],
  ['none', 'Free Lecture on Food Science', 'Admission is free. Learn about food safety.'], ['none', 'Food Drive', 'Bring canned food to the lobby.'], ['none', 'Yoga', 'Feel free to bring a lunch.'], ['none', 'Blood Drive', 'Donors get snacks and juice.'], ['none', 'Workshop', 'There is a lunch break at noon.'], ['none', 'Talk', 'Lunch will not be provided.'], ['none', 'Postponed: Pizza Party', 'Free pizza'], ['none', 'Museum Tour', 'Make a reservation at the cafe to enjoy dinner before or after the tour.'], ['none', 'Free Concert', 'A free evening of music.'], ['none', 'Talk on Meal Planning', 'Tips for meal planning on a budget.']
];
for (const [want, t, x] of CASES) test(`${want}: ${t}. ${x || ''}`, () => assert.equal(label(t, x), want));
test('kinds follow the words', () => { assert.deepEqual(foodIn('Pizza Party').kinds, ['pizza']); assert.ok(foodIn('Social', 'Boba will be served.').kinds.includes('drink')); });
test('who can come is only said when the listing says it', () => { assert.equal(openTo('This event is open to the public.'), 'everyone'); assert.equal(openTo('Members only'), 'members'); assert.equal(openTo('Join us at noon'), ''); });
test('events: past, far away, online, repeated and months-long listings are left out', () => {
  const now = Date.now(), h = 36e5, u = { location: { lat: 40, lon: -90 } }, e = (id, x) => ({ id, title: `Pizza party ${id}`, text: '', start: now + h, end: now + 3 * h, place: 'Quad', lat: null, lon: null, ...x });
  const got = foodEvents([e('ok'), e('ok'), e('past', { start: now - 9 * h, end: now - 7 * h }), e('far', { lat: 25, lon: -80 }), e('online', { place: 'Online' }), e('long', { end: now + 99 * 24 * h }), e('bad', { start: NaN })], u, now);
  assert.deepEqual(got.map(x => x.id), ['ok']); assert.ok(!('text' in got[0]), 'full descriptions stay on the school’s site');
});
