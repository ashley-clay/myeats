# Help build myEats

You don't have to be an expert. You know your campus, and that's the part nobody else can do.

## Ways to help, smallest first

1. **Tell us something is wrong.** A bad menu, a missing hall, an event with no food. [Open an issue](https://github.com/ashley-clay/myeats/issues/new/choose).
2. **Check a school.** Compare myEats with the sign in your dining hall and say what matched.
3. **Fix a detail.** Pennant colors, a hall's name, a nickname for your school. One line in `universities/<id>/config.json`.
4. **Connect your school.** Follow [Add a university](docs/ADD_A_UNIVERSITY.md).
5. **Write a connector.** One new menu system can light up many schools.
6. **Work on the app.** Pick something from the [roadmap](ROADMAP.md) and say so in the issue first.

## Set up

```bash
git clone https://github.com/<you>/myeats.git && cd myeats
npm install
npm test                      # data, rules and connectors: a few seconds
npm run build -- --fixtures   # builds with two made-up schools
npm start                     # builds with real data, after: npm run collect -- mit
npx playwright install chromium && npm run test:app   # the app itself
```

## The rules that keep myEats honest

- **No made-up data.** If a source doesn't say it, the app doesn't either.
- **Schools never mix.** There is no fallback school. Tests check this.
- **Ask first, then read.** No logins, no private keys, no getting around blocks. The collector follows robots.txt, and that doesn't change for one school.
- **Free means free.** An event is "Free food" only when its listing says the food is free.
- **Students' data stays theirs.** Nothing personal leaves the browser.
- **No keys.** The app has to run after a fresh clone.

## Style

Small files, plain names, short comments that say why. Words on screen are short and friendly, the way you'd text a friend. Try a change on a phone-size window too.

## Pull requests

Keep each one to a single idea. Add a test when you change a rule or a connector. A maintainer will reply as soon as they can; this is a student project, so finals week is slow.

Be kind. The [code of conduct](CODE_OF_CONDUCT.md) applies everywhere here.
