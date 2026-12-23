// Plates respect diets and allergies, every time.
import test from 'node:test'; import assert from 'node:assert/strict';
import { whyNot, ALLERGENS } from '../../recommendations/rules.js'; import { buildPlate } from '../../recommendations/plate.js'; import { fill } from '../../recommendations/kinds.js'; import { parsePasted } from '../../recommendations/paste.js';
const P = { diet: 'anything', allergies: [], cal: 2200, likes: '', never: '', dislikes: '', cuisines: [] }, it = (name, x = {}) => ({ name, allergens: [], tags: [], ...x });
test('a marked allergen always blocks the dish', () => { for (const a of ALLERGENS) assert.ok(whyNot(it('House special', { allergens: [a] }), { ...P, allergies: [a] }), a); });
test('fish and shellfish are different allergies', () => { assert.equal(whyNot(it('Special', { allergens: ['shellfish'] }), { ...P, allergies: ['fish'] }), ''); });
test('names warn when a menu doesn’t mark allergens', () => { assert.ok(whyNot(it('Peanut noodles'), { ...P, allergies: ['peanuts'] })); assert.ok(whyNot(it('Shrimp tacos'), { ...P, allergies: ['shellfish'] })); });
test('ingredient lists are read too', () => assert.ok(whyNot(it('Veggie bowl', { ingredients: 'rice, sesame oil' }), { ...P, allergies: ['sesame'] })));
test('diets', () => {
  assert.ok(whyNot(it('Beef stew'), { ...P, diet: 'vegetarian' })); assert.equal(whyNot(it('Bean chili', { tags: ['vegan'], tagged: true }), { ...P, diet: 'vegan' }), ''); assert.ok(whyNot(it('Bean chili', { tagged: true }), { ...P, diet: 'vegan' }), 'unmarked food on a marked menu is not called vegan');
  assert.ok(whyNot(it('Pepperoni pizza'), { ...P, diet: 'halal' })); assert.ok(whyNot(it('Pasta', { allergens: ['wheat'] }), { ...P, diet: 'gluten-free' }));
});
test('"never" and "skip" words', () => { assert.ok(whyNot(it('Mushroom risotto'), { ...P, never: 'mushroom' })); assert.ok(whyNot(it('Olive bread'), { ...P, dislikes: 'olive' })); });
const MENU = [it('Grilled chicken', { cal: 280, pro: 40 }), it('Cheeseburger', { cal: 520, pro: 30, allergens: ['milk', 'wheat'] }), it('Tofu stir fry', { cal: 300, pro: 18, allergens: ['soy'], tags: ['vegan'] }), it('Brown rice', { cal: 200, pro: 4, tags: ['vegan'] }), it('Steamed broccoli', { cal: 55, pro: 4, tags: ['vegan'] }), it('Garden salad', { cal: 90, pro: 3, tags: ['vegan'] }), it('Chocolate cake', { cal: 350, pro: 4, allergens: ['milk', 'eggs', 'wheat'] }), it('Watermelon', { cal: 45, pro: 1, tags: ['vegan'] })].map(i => fill({ ...i, tagged: true, marked: true }));
test('no plate ever breaks a rule, whatever the seed', () => {
  for (const p of [{ ...P, diet: 'vegan' }, { ...P, allergies: ['milk', 'wheat'] }, { ...P, diet: 'vegetarian', allergies: ['soy'] }]) for (let seed = 0; seed < 25; seed++) for (const i of Object.values(buildPlate(MENU, p, .35, seed)?.items || {})) assert.equal(whyNot(i, p), '', `${i.name}`);
});
test('nothing on the menu fits: no plate, not a wrong one', () => assert.equal(buildPlate(MENU.slice(0, 2), { ...P, diet: 'vegan' }, .35), null));
test('a pasted menu becomes dishes', () => { const r = parsePasted('Lunch\nGrill\nCheeseburger\nFrench fries\nDinner\nRoast chicken'); assert.match(JSON.stringify(r), /Cheeseburger/); assert.match(JSON.stringify(r), /Roast chicken/); });
