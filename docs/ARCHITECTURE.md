# Architecture

myEats is a static website plus a scheduled job. There's no server to run or pay for.

## From a school's page to a plate

1. **Collect.** Four times a day GitHub Actions runs `collector/run.js`. For each verified source it calls a connector, which returns one common shape. Today and tomorrow are read every time, later days about once a day, places about once a week.
2. **Save.** The results are small files: `data/<school>/menus/<date>.json`, `events.json`, `places.json`, and one `data/status.json`. If a source fails, the last good file stays, with the time it was read.
3. **Publish.** The same run builds the site into `dist/` and puts it on GitHub Pages.
4. **Show.** The app loads only the picked school's folder.
5. **Build a plate.** `recommendations/` scores each dish against the student's rules, in the browser.

## Schools never mix

Every data file says which school it belongs to. `src/data/feed.js` throws away any file whose name doesn't match the picked school, saved copies are kept per school, and a slow answer that arrives after you switch is ignored. There's no default school. `tests/unit/isolation.test.js` and the browser tests hold this in place.

## Is it really free?

`connectors/food-words.js` reads an event's own words and gives one of three labels:

| Label | Meaning |
| --- | --- |
| Free food | The listing says the food is free |
| Food offered, cost not stated | Food is mentioned, price isn't |
| Food may cost money | A ticket or price is mentioned |

No food words, no listing. It would rather miss an event than promise pizza that isn't there.

## Plates

Not AI, just rules. First `rules.js` removes everything that breaks a diet, an allergy or a "never". Then `plate.js` scores what's left: foods you like, protein if you asked for it, a vegetable, variety, and a sensible size. `taste.js` nudges the score from what you log, rate and swap, on your device. The app can always say why it picked something.

If a school doesn't post nutrition facts, `kinds.js` has typical values for each kind of food, and the app writes "about" in front of them.

## 3D

`src/scene/` draws the food with three.js. The models are made in code, and `scripts/art.mjs` renders the small pictures from the same models. The scene stops when it isn't on screen, drops detail on slow devices, holds still for people who ask for less motion, and falls back to pictures when there's no WebGL.

## Offline and alerts

`web/sw.js` keeps the app's files and the last menus you opened. Alerts are off until you turn them on. They show when you open the app, and on Android the installed app can also check in the background now and then. There's no push server.

## Food reports

"Post for everyone" opens a GitHub issue form with the details filled in. The app reads open issues with the `food-report` label, and each one fades after a few hours. Three 👎 with fewer 👍 hides one. No account? Share the report as a link.

## Hosting your own copy

Fork it, turn on Pages with "GitHub Actions" as the source, and enable workflows. Change `REPO` in `src/data/reports.js` and the address in `collector/http.js` so reports and robots.txt rules point to you.
