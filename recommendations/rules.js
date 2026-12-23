// Food rules: does this dish fit this student? Plain, readable checks. No AI, no network.
// `it` is a menu item, `p` is the student's profile. A menu that marks its food is trusted first; names are the backup.
export const ALLERGENS = ['milk','eggs','peanuts','tree nuts','soy','wheat','fish','shellfish','sesame'];
const HINT = { milk:/milk|cheese|cream|butter|yogurt|alfredo|latte|parfait|mozzarella|parmesan|feta|cheddar|pizza|quesadilla/, eggs:/egg|omelet|mayo|quiche|frittata|french toast|pancake|waffle/, peanuts:/peanut|pad thai/, 'tree nuts':/almond|walnut|pecan|cashew|pistachio|hazelnut|pesto/, soy:/soy|tofu|tempeh|edamame|teriyaki|miso/, wheat:/bread|bun|toast|bagel|pasta|spaghetti|noodle|pizza|pancake|waffle|cookie|cake|muffin|wrap|burger|sandwich|breaded|crouton|ramen|couscous|farro|barley|donut|roll\b/, fish:/fish|salmon|tuna|cod\b|tilapia|anchov|caesar/, shellfish:/shrimp|crab|lobster|scallop|prawn|clam|oyster|mussel/, sesame:/sesame|tahini|hummus|falafel/ };
// Words to look for when a menu publishes full ingredient lists.
const INGREDIENT = { milk: /\b(milk|cream|butter|cheese|whey|casein|yogurt)\b(?! ?(bean|nut))/, eggs: /\beggs?\b/, peanuts: /peanut/, 'tree nuts': /almond|walnut|pecan|cashew|pistachio|hazelnut|macadamia/, soy: /\bsoy/, wheat: /wheat|semolina|\bbarley\b|\brye\b/, fish: /\b(fish|salmon|tuna|cod|anchov\w*|tilapia)\b/, shellfish: /shrimp|crab|lobster|clam|oyster|scallop/, sesame: /sesame|tahini/ };
const MEAT = /chicken|beef|pork|turkey|bacon|sausage|\bham\b|steak|lamb|pepperoni|meat|brisket|\bribs?\b|duck|salami|prosciutto|chorizo|\bhot dog|carnitas|birria/, SEA = /fish|salmon|tuna|cod\b|tilapia|shrimp|crab|lobster|scallop|anchov|clam|seafood/, PORK = /pork|bacon|\bham\b|pepperoni|sausage|prosciutto|chorizo|carnitas|salami/, PLANT = /impossible|beyond|plant|vegan|vegetarian|veggie|meatless|tofu|mushroom birria/;
export const words = s => String(s || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
/* Returns '' when a food fits, or a short reason when it does not. */
export function whyNot(it, p) {
  const n = (it.name || '').toLowerCase(), t = (it.tags || []).join(' ').toLowerCase(), al = (it.allergens || []).join(' ').toLowerCase();
  const vegan = /vegan|plant based/.test(t), veg = vegan || /vegetarian/.test(t), plant = veg || PLANT.test(n);
  if (p.diet === 'vegan' && !(vegan || (!it.tagged && plant && !HINT.milk.test(n) && !HINT.eggs.test(n)) || (!it.tagged && !MEAT.test(n) && !SEA.test(n) && !HINT.milk.test(n) && !HINT.eggs.test(n)))) return 'Not marked vegan';
  if (p.diet === 'vegetarian' && !(veg || (!it.tagged && (plant || (!MEAT.test(n) && !SEA.test(n)))))) return 'Not marked vegetarian';
  if (p.diet === 'pescatarian' && MEAT.test(n) && !plant) return 'Has meat';
  if (p.diet === 'halal' && !/halal/.test(t) && (PORK.test(n) || /pork/.test(al)) && !plant) return 'Has pork';
  if (p.diet === 'kosher' && !/kosher/.test(t) && !plant && (PORK.test(n) || HINT.shellfish.test(n))) return 'Not kosher';
  if (p.diet === 'gluten-free' && !/gluten/.test(t) && (/wheat|gluten/.test(al) || HINT.wheat.test(n))) return 'Has gluten';
  for (const a of p.allergies || []) if (al.includes(a.replace(/s$/, '')) && !(a === 'fish' && !/(^|[ ,])fish/.test(al)) || HINT[a]?.test(n) && !(vegan && (a === 'milk' || a === 'eggs' || a === 'fish'))) return 'May have ' + a;
  for (const a of p.allergies || []) if (INGREDIENT[a]?.test((it.ingredients || '').toLowerCase())) return 'Ingredients list ' + a;
  for (const w of words(p.never)) if (n.includes(w) || (it.ingredients || '').toLowerCase().includes(w)) return 'Has ' + w;
  for (const w of words(p.dislikes)) if (n.includes(w)) return 'You skip ' + w;
  return '';
}
