// What a menu item is: the 3D model that stands for it, the part of the plate it belongs on,
// and typical numbers for one serving, used only when a menu lists none (always shown as "about").
export const KIND = {
  cooking:['main',180,13,2,13], pancakes:['main',350,8,55,11], bacon:['side',90,6,0,7], bagel:['main',290,11,56,2],
  croissant:['side',270,5,31,14], waffle:['main',310,7,46,11], hamburger:['main',480,27,36,25], pizza:['main',300,13,35,12],
  taco:['main',340,18,28,17], burrito:['main',560,27,68,20], sandwich:['main',420,24,42,17], spaghetti:['main',400,15,62,10],
  'curry-rice':['main',430,17,55,15], 'steaming-bowl':['main',410,18,58,12], 'pot-of-food':['side',170,8,22,6],
  'green-salad':['side',120,4,11,7], 'poultry-leg':['main',240,29,4,12], 'cut-of-meat':['main',270,27,2,17],
  'fried-shrimp':['main',220,19,12,10], fish:['main',210,25,4,10], broccoli:['side',55,4,9,1], carrot:['side',60,1,11,2],
  'ear-of-corn':['side',110,3,22,2], 'french-fries':['side',300,4,39,14], potato:['side',190,4,32,5], 'roasted-sweet-potato':['side',150,2,29,3],
  strawberry:['sweet',45,1,11,0], blueberries:['sweet',60,1,15,0], tangerine:['sweet',60,1,15,0], banana:['sweet',105,1,27,0],
  'red-apple':['sweet',95,0,25,0], grapes:['sweet',70,1,18,0], melon:['sweet',50,1,13,0], pineapple:['sweet',70,1,18,0],
  watermelon:['sweet',45,1,11,0], peach:['sweet',60,1,14,0], lemon:['extra',5,0,2,0],
  'bowl-with-spoon':['main',210,8,36,5], cookie:['sweet',190,2,26,9], shortcake:['sweet',320,4,46,14], doughnut:['sweet',270,4,32,14],
  cupcake:['sweet',290,3,42,12], 'soft-ice-cream':['sweet',200,4,26,9], custard:['sweet',150,4,25,4], pie:['sweet',300,3,43,14],
  'chocolate-bar':['sweet',210,3,28,11], 'cheese-wedge':['side',110,7,1,9], 'hot-beverage':['sweet',10,0,1,0], 'glass-of-milk':['sweet',120,8,12,5],
  'cup-with-straw':['sweet',110,1,27,0], beans:['side',150,9,26,1], bread:['side',130,4,24,2], 'cooked-rice':['side',200,4,44,1],
  sushi:['main',300,10,50,6], dumpling:['main',260,11,32,10], 'hot-dog':['main',310,12,26,18], avocado:['side',110,1,6,10],
  tomato:['side',25,1,5,0], mushroom:['side',45,3,6,2], 'stuffed-flatbread':['main',450,24,44,19], falafel:['main',280,11,30,13],
  egg:['side',75,6,1,5], 'leafy-green':['side',40,3,6,1], cucumber:['side',15,1,3,0], 'bell-pepper':['side',35,1,7,1],
  'shallow-pan-of-food':['main',340,17,36,14], flatbread:['side',170,5,30,3], peanuts:['side',160,6,6,14], 'hot-pepper':['extra',10,0,2,0],
  'canned-food':['extra',30,1,7,0], 'honey-pot':['extra',60,0,16,0], butter:['extra',70,0,0,8], chips:['side',150,2,19,7], popcorn:['side',120,2,15,6], tamale:['main',290,10,32,13]
};
const RULES = [
  [/\b(ketchup|mustard|mayo\w*|aioli|dressing|vinaigrette|salsa|hot sauce|sauce|ranch|gravy|relish|syrup|jam|jelly|croutons?)\b(?!.*(chicken|pasta|beef|pork|rice|tofu|fish))/, 'canned-food'],
  [/\b(honey|agave)$/, 'honey-pot'], [/^(whipped |vegan )?(butter|margarine|cream cheese)$/, 'butter'],
  [/consom|consume|broth\b/, 'pot-of-food'],
  [/pancake|french toast|crepe/, 'pancakes'], [/waffle(?! fr)/, 'waffle'], [/bagel/, 'bagel'], [/croissant|danish|scone|biscuit|pastr/, 'croissant'],
  [/oatmeal|oats\b|granola|cereal|grits|porridge|yogurt|parfait|chia/, 'bowl-with-spoon'],
  [/english muffin/, 'bread'], [/juice|soda\b|lemonade|smoothie/, 'cup-with-straw'], [/cheerios|corn flakes|krispies|raisin bran|froot loops|frosted flakes|lucky charms|\bchex\b/, 'bowl-with-spoon'],
  [/cookie|brownie|blondie|biscotti/, 'cookie'], [/cupcake|muffin/, 'cupcake'], [/donut|doughnut|beignet/, 'doughnut'], [/ice cream|gelato|sorbet|soft serve|froyo/, 'soft-ice-cream'],
  [/\b(pie|cobbler|(apple|peach|berry|cherry|pear) crisp|tart)\b(?!.*(pizza|chicken|pot|shepherd))/, 'pie'], [/cheesecake|\bcake|tres leches|tiramisu/, 'shortcake'], [/pudding|flan|custard|mousse|panna cotta/, 'custard'], [/chocolate/, 'chocolate-bar'],
  [/pizza|calzone|stromboli/, 'pizza'], [/burger|patty|slider/, 'hamburger'], [/hot dog|bratwurst|\bbrat\b|frank/, 'hot-dog'],
  [/burrito|wrap\b|chimichanga|enchilada/, 'burrito'], [/taco|birria|nacho|tostada|fajita|quesadilla/, 'taco'], [/tamale/, 'tamale'],
  [/gyro|pita (?!chip)|shawarma|kebab|naanwich/, 'stuffed-flatbread'], [/falafel/, 'falafel'],
  [/sandwich|\bsub\b|panini|\bblt\b|\bclub\b|melt\b|hoagie|philly/, 'sandwich'],
  [/soup|chili\b(?!.*(lime|garlic|oil))|chowder|bisque|stew|broth|consom|gumbo|jambalaya|ramen broth/, 'pot-of-food'],
  [/ramen|lo mein|pad thai|udon|soba|noodle|pho\b|stir.?fry/, 'steaming-bowl'],
  [/pasta|spaghetti|penne|lasagna|alfredo|ravioli|tortellini|macaroni|mac (and|&|n)|ziti|fettuccine|rigatoni|gnocchi|linguine/, 'spaghetti'],
  [/curry|masala|tikka|korma|teriyaki|rice bowl|grain bowl|poke/, 'curry-rice'], [/paella|casserole|shepherd|stroganoff|hash\b(?! ?brown)|scrambler|skillet/, 'shallow-pan-of-food'],
  [/sushi|california roll|nigiri/, 'sushi'], [/dumpling|potsticker|gyoza|pierogi|empanada|samosa|egg roll|spring roll/, 'dumpling'],
  [/omelet|scrambled|fried egg|frittata|quiche/, 'cooking'], [/boiled egg|^eggs?$/, 'egg'], [/bacon|sausage|\bham\b|prosciutto|pepperoni/, 'bacon'],
  [/shrimp|prawn|crab|lobster|scallop|seafood/, 'fried-shrimp'], [/salmon|tilapia|cod\b|tuna|fish|catfish|pollock|trout|mahi/, 'fish'],
  [/salad(?!.*bar)|slaw/, 'green-salad'],
  [/chicken|turkey|wings?\b|duck|nugget|tender/, 'poultry-leg'], [/beef|steak|pork|lamb|brisket|ribs?\b|meatball|meatloaf|roast (?!.*(potato|veg|broc|carr))|carnitas/, 'cut-of-meat'],
  [/tofu|tempeh|seitan|plant.based|impossible|beyond/, 'shallow-pan-of-food'],
  [/\bchips?\b(?!.*cookie)|nacho|crisps/, 'chips'], [/fries|tots|hash ?brown|onion ring/, 'french-fries'], [/sweet potato|yam\b/, 'roasted-sweet-potato'], [/potato/, 'potato'],
  [/green bean|string bean/, 'leafy-green'], [/rice|quinoa|couscous|farro|risotto|barley/, 'cooked-rice'], [/hummus|lentil|chickpea|garbanzo|bean(?! sprout)|edamame|peas\b/, 'beans'],
  [/broccoli|cauliflower|brussels/, 'broccoli'], [/carrot/, 'carrot'], [/corn\b/, 'ear-of-corn'], [/mushroom/, 'mushroom'], [/tomato/, 'tomato'], [/cucumber|zucchini|pickle|squash/, 'cucumber'],
  [/jalape|chil[ie]s?\b/, 'hot-pepper'], [/pepper(?!oni|mint|corn)/, 'bell-pepper'], [/avocado|guac/, 'avocado'],
  [/spinach|kale|lettuce|romaine|greens|cabbage|chard|arugula|asparagus|green bean|celery/, 'leafy-green'], [/vegetable|veggie|medley/, 'broccoli'],
  [/strawberr|raspberr/, 'strawberry'], [/blueberr|blackberr|berries|raisin|craisin/, 'blueberries'], [/orange|clementine|tangerine|mandarin|grapefruit/, 'tangerine'], [/banana/, 'banana'], [/\bapples?\b(?!.*juice)/, 'red-apple'],
  [/grape/, 'grapes'], [/watermelon/, 'watermelon'], [/melon|cantaloupe|honeydew|kiwi/, 'melon'], [/pineapple|mango/, 'pineapple'], [/peach|pear|plum|apricot|fruit/, 'peach'], [/lemon|lime/, 'lemon'],
  [/cheese|mozzarella|parmesan|feta|cheddar/, 'cheese-wedge'], [/coffee|\btea\b|latte|cocoa|espresso/, 'hot-beverage'], [/milk/, 'glass-of-milk'], [/juice|soda|lemonade|smoothie|water\b|drink|punch/, 'cup-with-straw'],
  [/naan|flatbread|pita|tortilla/, 'flatbread'], [/bread|toast|roll\b|bun\b|baguette/, 'bread'], [/nuts?\b|almond|peanut|walnut|pecan|seeds?\b/, 'peanuts'], [/popcorn/, 'popcorn'], [/egg/, 'cooking']
];
// First matching rule wins, so the order of RULES matters.
export function kindOf(name) {
  const n = String(name || '').toLowerCase();
  for (const [re, k] of RULES) if (re.test(n)) return k;
  return 'shallow-pan-of-food';
}
export const roleOf = k => KIND[k][0];
export function fill(it) { // adds art, role and, where the menu had no numbers, a typical estimate
  const kind = kindOf(it.name), [role, c, p, cb, f] = KIND[kind];
  const o = { ...it, name: it.name.replace(/\s+\d{1,2}[./]\d{1,2}[./]\d{2,4}$/, ''), kind, role };
  if (o.cal == null || o.cal === '') Object.assign(o, { cal: c, pro: p, carb: cb, fat: f, est: true });
  return o;
}

// Everyday foods a student can log when they ate somewhere without a menu.
export const QUICK = ['Scrambled eggs','Omelet','Pancakes','Waffle','French toast','Bagel with cream cheese','Oatmeal','Greek yogurt','Cereal and milk','Bacon','Sausage links','Banana','Apple','Orange','Strawberries','Fruit cup','Grilled chicken','Fried chicken tenders','Chicken wings','Cheeseburger','Veggie burger','Hot dog','Cheese pizza slice','Pepperoni pizza slice','Tacos','Chicken burrito bowl','Burrito','Quesadilla','Turkey sandwich','Grilled cheese','Chicken wrap','Spaghetti and meatballs','Mac and cheese','Chicken alfredo','Ramen','Pad thai','Chicken curry','Teriyaki rice bowl','Sushi roll','Dumplings','Salmon','Shrimp','Steak','Tofu stir fry','Falafel','Black beans','Hummus','White rice','Brown rice','Quinoa','French fries','Mashed potatoes','Sweet potato','Broccoli','Green beans','Corn','Carrots','Caesar salad','Garden salad','Tomato soup','Chili','Dinner roll','Peanut butter toast','Trail mix','Chips','Popcorn','Chocolate chip cookie','Brownie','Ice cream','Cake slice','Muffin','Donut','Coffee','Latte','Milk','Orange juice','Soda','Smoothie'].map(name => fill({ name }));

