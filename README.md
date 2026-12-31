# EMT'dle

A daily diagnosis game for EMT students. One patient a day, six guesses, and one new finding after each miss.

It is a plain static site: no build step, no dependencies, no server.

| File | What it does |
| --- | --- |
| `cases.js` | The daily cases (`CASES`), plus the extra choices in the guess list (`DECOYS`) |
| `bank.js` | The practice bank (`BANK`): 150 cases, 10 per topic |
| `game.js` | Game rules, saved stats, sharing |
| `style.css` | The look |
| `fonts/` | The Overpass typeface, served with the site (SIL Open Font License) |
| `check-cases.js` | Checks both case lists for mistakes (needs Node 18 or newer) |

## Run it

Open `index.html` in a browser.

## Daily cases and practice

- **Daily:** `CASES` in `cases.js` plays one case per day, in file order, and loops after the last one.
- **Practice:** `BANK` in `bank.js` only. Practice never uses a daily case and never shows a daily answer in its guess list, so a practice game cannot spoil a future day.
- Practice has 15 topics with 10 cases each: "Children and teens" (patients under 18) and one topic for each of the 14 body systems (adults, 18 and up).

## Add a case

1. Daily: paste the new case at the **end** of `CASES` in `cases.js`. Adding to the end keeps the schedule for earlier days the same.
   Practice: add it to `BANK` in `bank.js`, and keep 10 per topic.
2. Write exactly six findings, vaguest first and most telling last.
3. Run `node check-cases.js`.

A diagnosis must be unique across `CASES` and `BANK`, including its other names. The exceptions are a few common diagnoses that repeat in `CASES` on purpose, which must keep the same body system, and the practice case `Chemical nerve agent poisoning`, which also accepts the daily names `organophosphate poisoning` and `pesticide poisoning` as answers. `check-cases.js` enforces these rules, and it also checks that no finding gives away the answer.

## Hosting

GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.

Visits are counted with Cloudflare Web Analytics. The snippet is at the bottom of `index.html`, and the dashboard is in the Cloudflare account that owns the token. The About page on the site describes this to players.

## Disclaimer

For study and fun only. This is not medical advice. Follow your local protocols and medical direction.
