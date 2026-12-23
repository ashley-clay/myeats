<div align="center">

<a href="https://ashley-clay.github.io/myeats/"><img src="docs/images/hero.png" alt="myEats: your campus has food, you just have to find it" width="100%"></a>

# myEats

**The open-source campus food platform.**<br>
Discover your campus. Find your food. Build your plate.

[**Open the app**](https://ashley-clay.github.io/myeats/) · [Add your school](docs/ADD_A_UNIVERSITY.md) · [Ideas and questions](https://github.com/ashley-clay/myeats/discussions)

[![Tests](https://github.com/ashley-clay/myeats/actions/workflows/test.yml/badge.svg)](https://github.com/ashley-clay/myeats/actions/workflows/test.yml)
[![Menus and website](https://github.com/ashley-clay/myeats/actions/workflows/deploy.yml/badge.svg)](https://github.com/ashley-clay/myeats/actions/workflows/deploy.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-d9281a)](LICENSE)

</div>

## Why it exists

The dining hall menu is on one website. The free pizza is in a flyer, a newsletter or somebody's group chat. Meanwhile you have eleven minutes between classes and you're standing in front of a burrito, wondering if there was something better across campus.

myEats puts it in one place: what your dining halls are serving today, a plate that fits how you eat, and the campus events that are feeding people.

<div align="center"><img src="docs/images/demo.gif" alt="The opening burger comes apart, then a plate built from a real Princeton menu, then food events at Stanford" width="300"></div>

## What it does

- **My Plate.** Builds breakfast, lunch and dinner from today's real menu, in 3D. Swipe between meals, tap a food, swap what you don't want.
- **Your rules.** Vegan, halal, gluten-free, allergies, foods you hate. If a dish doesn't fit, it stays off your plate.
- **Free food.** Reads campus calendars and finds the events that mention food. It says "Free food" only when the listing does.
- **Campus.** Every hall, every station, search, hours, a side-by-side comparison and a map.
- **My Food.** Log what you ate, plan your week, save favorites, collect stamps in a campus food passport. No streaks and no guilt.
- **Friends.** Share a plate or a lunch invitation with a normal link. Nobody needs an account.
- **On your phone.** Installs like an app on iPhone, Android and computers, and opens offline.

<div align="center"><img src="docs/images/screens.png" alt="My Plate at Princeton, food events at Stanford, dining halls at Berkeley" width="100%"></div>

## Get it

Open **[ashley-clay.github.io/myeats](https://ashley-clay.github.io/myeats/)** and pick your school. To keep it on your phone:

- **iPhone:** in Safari, tap Share, then *Add to Home Screen*.
- **Android:** in Chrome, tap the menu, then *Install app*.
- **Computer:** in Chrome or Edge, click the install icon in the address bar.

## Schools

A source counts as **Working** only after it was read for real and checked. The dates are in each school's file.

- **Needs permission** means the school's system asks automated readers to stay out, so myEats does. [This letter](docs/ASK_YOUR_SCHOOL.md) asks them for a yes.
- **Open** means nobody has connected it yet. **That's the best way to help.**

| University | Menus | Events |
| --- | --- | --- |
| [Boston College](universities/boston-college/config.json) | Working | Working |
| [Boston University](universities/boston-university/config.json) | Open | Working |
| [Brown University](universities/brown/config.json) | Open | Working |
| [Case Western Reserve University](universities/case-western/config.json) | Working | Working |
| [Cornell University](universities/cornell/config.json) | Needs permission | Working |
| [Duke University](universities/duke/config.json) | Open | Working |
| [Emory University](universities/emory/config.json) | Working | Working |
| [Lehigh University](universities/lehigh/config.json) | Open | Working |
| [Massachusetts Institute of Technology](universities/mit/config.json) | Working | Working |
| [New York University](universities/nyu/config.json) | Open | Working |
| [Northeastern University](universities/northeastern/config.json) | Open | Working |
| [Princeton University](universities/princeton/config.json) | Working | Needs permission |
| [Stanford University](universities/stanford/config.json) | Open | Working |
| [The University of Texas at Austin](universities/ut-austin/config.json) | Working | Working |
| [Tufts University](universities/tufts/config.json) | Needs permission | Working |
| [University of California, Berkeley](universities/uc-berkeley/config.json) | Working | Working |
| [University of California, Davis](universities/uc-davis/config.json) | Open | Working |
| [University of California, Irvine](universities/uc-irvine/config.json) | Open | Working |
| [University of California, Los Angeles](universities/ucla/config.json) | Working | Open |
| [University of California, San Diego](universities/uc-san-diego/config.json) | Open | Working |
| [University of California, Santa Barbara](universities/uc-santa-barbara/config.json) | Working | Working |
| [University of Georgia](universities/georgia/config.json) | Open | Working |
| [University of Maryland, College Park](universities/maryland/config.json) | Working | Open |
| [University of Notre Dame](universities/notre-dame/config.json) | Open | Working |
| [University of Pennsylvania](universities/penn/config.json) | Working | Open |
| [University of Rochester](universities/rochester/config.json) | Open | Working |
| [University of Washington](universities/washington/config.json) | Open | Working |
| [University of Wisconsin-Madison](universities/wisconsin/config.json) | Open | Working |
| [Vanderbilt University](universities/vanderbilt/config.json) | Needs permission | Working |
| [Villanova University](universities/villanova/config.json) | Working | Open |
| [Wake Forest University](universities/wake-forest/config.json) | Open | Working |
| [Washington University in St. Louis](universities/washu/config.json) | Open | Working |

<details><summary>The other 20 schools</summary>

| University | Menus | Events |
| --- | --- | --- |
| [California Institute of Technology](universities/caltech/config.json) | Open | Open |
| [Carnegie Mellon University](universities/carnegie-mellon/config.json) | Open | Open |
| [Columbia University](universities/columbia/config.json) | Needs permission | Open |
| [Dartmouth College](universities/dartmouth/config.json) | Open | Needs permission |
| [Georgetown University](universities/georgetown/config.json) | Open | Open |
| [Georgia Institute of Technology](universities/georgia-tech/config.json) | Open | Open |
| [Harvard University](universities/harvard/config.json) | Needs permission | Open |
| [Johns Hopkins University](universities/johns-hopkins/config.json) | Open | Open |
| [Northwestern University](universities/northwestern/config.json) | Open | Open |
| [Rice University](universities/rice/config.json) | Open | Open |
| [Rutgers University-New Brunswick](universities/rutgers/config.json) | Needs permission | Open |
| [The Ohio State University](universities/ohio-state/config.json) | Open | Open |
| [University of Chicago](universities/uchicago/config.json) | Open | Open |
| [University of Florida](universities/florida/config.json) | Open | Open |
| [University of Illinois Urbana-Champaign](universities/illinois/config.json) | Open | Needs permission |
| [University of Michigan](universities/michigan/config.json) | Needs permission | Needs permission |
| [University of North Carolina at Chapel Hill](universities/unc/config.json) | Needs permission | Open |
| [University of Southern California](universities/usc/config.json) | Open | Open |
| [University of Virginia](universities/virginia/config.json) | Open | Open |
| [Yale University](universities/yale/config.json) | Needs permission | Needs permission |

</details>

Any other college works too: type its name in the app, then paste today's menu.

## Add your school

One school is one small file. If your dining site uses a system we already read, you may not need to write any code.

```bash
npm run new-school -- "Howard University" howard.edu Washington DC 38.9227,-77.0194 America/New_York
npm run check-school -- howard
```

The [step-by-step guide](docs/ADD_A_UNIVERSITY.md) covers the rest. New to open source? Try a [good first issue](https://github.com/ashley-clay/myeats/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

## Run it yourself

You need [Node.js](https://nodejs.org) 20 or newer. There are no keys, accounts or databases to set up.

```bash
git clone https://github.com/ashley-clay/myeats.git
cd myeats
npm run setup
```

That installs everything, reads today's menus and opens the app at `http://localhost:4173`. To read just one school, run `npm install`, `npm run collect -- mit` and then `npm start`.

## How it works

```mermaid
flowchart LR
  A[School menus and calendars] -->|four times a day| B[GitHub Actions<br>collector]
  B --> C[Plain JSON files<br>one folder per school]
  C --> D[GitHub Pages]
  D --> E[The app in your browser]
  E --> F[(Your phone's storage<br>plates, log, settings)]
```

There's no server. A scheduled job reads public pages, follows each site's robots.txt and saves small files. The app picks a plate with [plain rules you can read](recommendations/), right on your device. More in [Architecture](docs/ARCHITECTURE.md).

| Folder | What's in it |
| --- | --- |
| [`universities/`](universities/) | One file per school |
| [`connectors/`](connectors/) | Readers for menu and calendar systems |
| [`collector/`](collector/) | The scheduled job |
| [`recommendations/`](recommendations/) | Plates, food rules, weekly insights |
| [`src/`](src/) | The app: JavaScript modules and [three.js](https://threejs.org) |
| [`tests/`](tests/) | Including the ones that prove schools never mix |

## Your privacy

No account, no ads, no tracking. Your allergies, plates and food log stay in your browser. You can export or erase them in Settings. Sharing puts the plate inside the link itself, so it never touches a server. Campus food reports are the one public thing: they're GitHub issues, and you choose to post them.

## Good to know

- Menus change. **If you have an allergy, always check the sign or ask the staff.** myEats is not medical advice.
- Some schools don't post nutrition facts. myEats marks its own estimates with "about".
- Most halls close over breaks, so menus go quiet then.
- myEats is a student project. It isn't run or endorsed by any university.

## Help out

Read [CONTRIBUTING](CONTRIBUTING.md), look at the [roadmap](ROADMAP.md), or just tell us a menu was wrong. If myEats finds you a free lunch, a star helps the next hungry student find it.

Made by [Ashley Clay](https://github.com/ashley-clay). Code under the [MIT license](LICENSE). [Credits](docs/CREDITS.md).
