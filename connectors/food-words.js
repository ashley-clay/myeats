// Reads an event listing and decides, from its own words, whether it has food and whether that food is free.
// It would rather miss an event than promise food that isn't there. tests/unit/food-words.test.js holds the examples.
const FOOD = '(?:food|meals?|breakfast|brunch|lunch(?:eon)?|dinner|supper|pizza|tacos?|barbecue|bbq|bagels?|donuts?|doughnuts?|cookies?|cupcakes?|cake|ice cream|popsicles?|dessert|desserts|snacks?|refreshments?|appetizers?|hors d.?oeuvres|sandwiches|sushi|burgers?|hot dogs?|wings|samosas|pastries|(?:sweet |tasty |free )treats|candy|coffee|tea|boba|bubble tea|hot chocolate|cocoa|smoothies?|light bites|catering|buffet|potluck|fruit|popcorn|chips|pancakes|waffles|empanadas|dumplings|pie)';
const GIVEN = '(?:provided|served|available|included|on us|on hand|supplied|offered)';
const NOT = /feel free|reservations?\b.{0,40}(?:caf[eé]|restaurant)|\b(?:bring|pack|buy|order|donate|eat a healthy|before or after|ahead of time)\b.{0,30}(?:food|lunch|dinner|meals?|snacks?|breakfast|before|after)|blood (?:drive|donation)|donate blood|necessities|meal planning|meal plan\b|mindful eating|food (?:drive|pantry|pantries|insecurity|bank|science|systems?|studies|safety|policy|security|justice|sovereignty|waste|donations?|industry|allerg\w*|access|web|handler|stamps?)|(?:no|not|without|bring your own|byo|purchase your own|on your own for) (?:outside )?(?:food|lunch|meals?|snacks?|dinner|breakfast)|(?:food|lunch|dinner|meals?|snacks?|refreshments?) (?:is |are |will )?(?:not|n.t) |lunch break|(?:break|recess) for lunch|coffee table|tea ceremony history|piece of cake|collect(?:ing)? (?:canned )?food|(?:non.?perishable|canned) food|(?:tea|fruit) fl(?:y|ies)|hot potato/;
const PATTERNS = [
  new RegExp(`\\b(?:free|complimentary)\\s+(?:(?!(?:and|or|for|to|with|admission|giveaways?|event|registration)\\b)[\\w'’,-]+\\s+){0,3}?${FOOD}\\b`), new RegExp(`\\b${FOOD}\\s+(?:is|are|will be|and [\\w ]{2,24}(?: will be| are| is)?|to be)?\\s*${GIVEN}\\b`),
  new RegExp(`\\b(?:enjoy|with|serving|providing|provide|grab|includes?|including|featuring|offering|over|eat|have|be) (?:some |a |an |light |delicious |tasty |free |complimentary |hot |fresh |catered |[\\w'’-]+ ){0,3}${FOOD}\\b`),
  /\b(?:pizza|taco|ice cream|boba|donut|bagel|pancake|waffle|cookie|cupcake|s'?mores|dessert|barbecue|bbq|crawfish|chili|snack) (?:party|social|night|bar|break|truck|trucks|study break|giveaway|cook-?off|day|lunch|breakfast|run)\b/, /\b(?:community|welcome|shabbat|iftar|potluck|holiday|thanksgiving|farewell|family|friendsgiving|group|cultural|international|annual) (?:dinner|lunch|luncheon|breakfast|brunch|meal|potluck|supper|banquet)\b/,
  /\b(?:lunch and learn|lunch & learn|lunch n learn|coffee hour|tea time|cookout|potluck|ice cream social|coffee and conversation|coffee chat|donuts with|bagels with|pizza with|dinner and discussion|food trucks?|free food)\b/
];
const KIND = [['pizza', /pizza/], ['meal', /\b(?:meals?|breakfast|brunch|lunch(?:eon)?|dinner|supper|barbecue|bbq|cookout|buffet|tacos?|burgers?|sandwiches|sushi|potluck|banquet|iftar|shabbat|food trucks?)\b/], ['dessert', /dessert|ice cream|cookies?|cupcakes?|\bcake|donuts?|doughnuts?|popsicle|s'?mores|candy|\bpie\b|pastries/], ['drink', /coffee|\btea\b|boba|cocoa|hot chocolate|smoothie/], ['snack', /snacks?|refreshments?|appetizers?|hors d|light bites|bagels?|popcorn|chips|fruit|samosas|treats|empanadas|dumplings/]];
const PAID = /\$\s?\d|\b(?:for|available for|to) purchase\b|\btickets? (?:required|include|are|cost|on sale|price)|\bcost:? |\badmission fee|\bper (?:person|plate)\b|dutch treat|no.?host|\bpurchase (?:food|lunch|dinner|tickets)|\bfor sale\b|\bfundraiser|\bproceeds\b/;
const AVOID = /postponed|cancell?ed|blood (?:drive|donation)|food drive|deadline/;

/* Long sentences are cut to the part that names the food. */
function excerpt(line, at) {
  if (line.length <= 170) return line; const from = Math.max(0, at - 60), piece = line.slice(from, from + 160).replace(/\s+\S*$/, '');
  return (from ? '...' + piece.replace(/^\S*\s+/, '') : piece) + (from + 160 < line.length ? '...' : '');
}
export function foodIn(title, text) {
  const clean = s => String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim(), t = clean(title); if (AVOID.test(t.toLowerCase())) return null;
  const lines = [t, ...clean(text).split(/(?<=[.!?])\s+|\s[•|·]\s|\s-\s(?=[A-Z])/)].filter(s => s.length > 3);
  let best = null;
  lines.forEach((s, i) => { const l = s.toLowerCase(); if (NOT.test(l)) return; const n = PATTERNS.findIndex(p => p.test(l)); if (n < 0) return; const free = n === 0 || /\bfree food\b/.test(l), score = (free ? 10 : 0) + (i === 0 ? 1 : 0) + (n === 1 ? 5 : 0); if (!best || score > best.score) best = { score, line: s, free, at: l.search(PATTERNS[n]) }; });
  if (!best) return null;
  const all = lines.join(' ').toLowerCase().replace(/\b(?:win|worth|prizes?|gift cards?|raffle)\b[^.]{0,40}/g, ''), said = best.line.toLowerCase(), kinds = KIND.filter(([, r]) => r.test(said)).map(k => k[0]);
  return { food: excerpt(best.line, best.at), kinds: kinds.length ? kinds : ['snack'], free: PAID.test(all) ? 'paid' : best.free ? 'confirmed' : 'offered' };
}
export function openTo(text) {
  const t = String(text || '').toLowerCase();
  if (/open to (?:the )?(?:public|all|everyone|anyone)|public (?:is )?(?:welcome|invited)|all are welcome|everyone (?:is )?welcome|free and open/.test(t)) return 'everyone';
  if (/members only|for members|invite.only|by invitation/.test(t)) return 'members'; if (/(?:open to|for|all) (?:[\w-]+ ){0,3}(?:students|undergrad\w*|grad(?:uate)? students)\b|students only/.test(t)) return 'students'; return '';
}
