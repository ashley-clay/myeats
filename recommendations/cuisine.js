// Which kitchen a dish comes from, judged by its name. Used for favorite cuisines and passport stamps.
export const CUISINES = ['American', 'Italian', 'Mexican', 'East Asian', 'Indian', 'Mediterranean', 'Southern', 'Caribbean'];
const MATCH = [
  ['Indian', /masala|tikka|curry|paneer|naan|samosa|korma|vindaloo|biryani|\bdal\b|chana/],
  ['East Asian', /ramen|lo mein|teriyaki|sushi|dumpling|potsticker|kimchi|bulgogi|bibimbap|pad thai|\bpho\b|udon|soba|stir.?fry|general tso|orange chicken|fried rice|banh mi|miso|\bbao\b/],
  ['Mexican', /taco|burrito|quesadilla|enchilada|carnitas|birria|tamale|elote|pozole|salsa|guacamole|tostada|fajita|chilaquiles/],
  ['Italian', /pizza|pasta|lasagna|risotto|parmesan|marinara|alfredo|pesto|gnocchi|penne|spaghetti|ziti|calzone|bolognese|ravioli|caprese/],
  ['Mediterranean', /falafel|hummus|gyro|shawarma|tzatziki|kebab|tabbouleh|pita|feta|baba gan|harissa|couscous/],
  ['Caribbean', /jerk|plantain|mojo|rice and peas|oxtail|empanada/],
  ['Southern', /grits|collard|cornbread|gumbo|jambalaya|fried chicken|biscuit|barbecue|\bbbq\b|brisket|hush pupp|catfish|mac (and|&|n) cheese/],
  ['American', /burger|hot dog|grilled cheese|meatloaf|pot roast|buffalo|sandwich|\bclub\b|fries|pancake|waffle/]
];
export const cuisineOf = name => MATCH.find(([, re]) => re.test(String(name || '').toLowerCase()))?.[0] || '';
