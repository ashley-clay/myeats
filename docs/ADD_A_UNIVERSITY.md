# Add a university

A school is one file, `universities/<id>/config.json`. Start here even if your school is already listed: the same steps connect its menus or events.

## 1. Make the file

```bash
npm install
npm run new-school -- "Howard University" howard.edu Washington DC 38.9227,-77.0194 America/New_York
```

Set `short` (the words on the pennant), `aliases` (what students call it) and the two pennant `colors`. The location is the middle of campus.

You can stop here and open a pull request. The school shows up in the app, clearly marked as not connected yet.

## 2. Find where the food is posted

Open your dining site and your events calendar. Look at the web address and the bottom of the page.

| If you see | Use this connector |
| --- | --- |
| `*.cafebonappetit.com` | `bonappetit` |
| `longmenu.aspx` (FoodPro) | `foodpro` |
| A calendar with `/api/2/events` or "Powered by Localist" | `localist` |
| `/live/json/v2/events` (LiveWhale) | `livewhale` |
| `trumba.com/calendars/` | `trumba` |
| `/events.rss` on an Engage site | `engage` |
| Any link that ends in `.ics` | `ical` |
| A Bedework calendar | `bedework` |

Copy the shape from a school that already uses it: [MIT](../universities/mit/config.json) for Bon Appétit and Localist, [UT Austin](../universities/ut-austin/config.json) for FoodPro, [Emory](../universities/emory/config.json) for Trumba.

## 3. Make sure we're allowed

- The page must open **without signing in**.
- Open `https://the-site.edu/robots.txt`. If it disallows the page for `*`, we stay out. The collector checks this too and will refuse.
- No private keys, no app passwords, no getting around a block.

If the answer is no, set the status to `awaiting-authorization`, say why in `note`, and send your dining team [this letter](ASK_YOUR_SCHOOL.md).

As of December 2026, Nutrislice, NetNutrition and Dine On Campus either ask automated readers to stay out or turn them away. A yes from your school changes that.

## 4. Test it for real

```bash
npm run check-school -- howard
npm run check-school -- howard 2027-01-20   # a day when the halls are open
```

Compare a few dishes and events with the school's own page. If they match, set `status` to `verified` and `verifiedOn` to today.

| Status | When to use it |
| --- | --- |
| `verified` | You ran the check and it matched |
| `awaiting-authorization` | It exists, but the school's system says no to automated readers |
| `unavailable` | Nothing open was found, or it isn't tested yet. Say what's missing in `note` |

A school with both sources verified shows as "Fully verified" in the app. One of two shows as "Partly connected".

## 5. Send it

```bash
npm test
```

Open a pull request with one school in it. The tests check the file, the connector names and that no other school's data is touched.

## Writing a new connector

A menu connector is a file in `connectors/menus/` with three things:

```js
export const about = 'What this reads';
export function parse(page) { /* text in, dishes out. Easy to test. */ }
export async function read({ url, options, date, http }) { /* returns [{ id, name, hours, meals }] */ }
```

Use `http.getText` or `http.getJson`, never `fetch`: they wait between requests and follow robots.txt. Build dishes with `dish()` and halls with `hall()` from `connectors/shared.js`. If the site only shows today, also export `todayOnly = true`. Leave out what the school doesn't post, and never guess an allergen. Event connectors work the same way in `connectors/events/`.

Add it to `index.js` in that folder and give it a short test in `tests/unit/connectors.test.js`.
