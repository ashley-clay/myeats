// Boston College Dining publishes today's full menu as one open JSON file.
import { dish, hall, mealOf, number } from '../shared.js';
export const about = 'BC Dining daily menu file', todayOnly = true;
export function parse(rows, date) {
  const [y, m, d] = date.split('-'), halls = new Map;
  for (const r of rows) {
    if (r.Serve_Date !== `${m}/${d}/${y}`) continue; if (!halls.has(r.Location_Name)) halls.set(r.Location_Name, hall(r.Location_Name));
    halls.get(r.Location_Name).add(mealOf(r.Meal_Name), dish({ name: r.Recipe_Print_As_Name || r.Recipe_Name, station: r.Menu_Category_Name, cal: number(r.Calories), pro: number(r.Protein), carb: number(r.Total_Carb), fat: number(r.Total_Fat), serving: r.Serving_Size, ingredients: r.Ingredient_List, marks: [...String(r.Allergens || '').split(','), ...String(r.web_codes_fullnames || '').split(',')], tagged: true, marked: true }));
  }
  return [...halls.values()].filter(h => !h.empty).map(x => x.h);
}
export const read = async ({ url, date, http }) => parse(await http.getJson(url), date);
