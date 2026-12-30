# EMT'dle

A daily diagnosis game for EMT students. One patient a day, six guesses, and one new finding after each miss.

It is a plain static site: no build step, no dependencies, no server.

| File | What it does |
| --- | --- |
| `cases.js` | Every case, plus the extra choices in the guess list |
| `game.js` | Game rules, saved stats, sharing |
| `style.css` | The look |
| `fonts/` | The Overpass typeface, served with the site (SIL Open Font License) |
| `check-cases.js` | Checks the case bank for mistakes |

## Run it

Open `index.html` in a browser.

## Add a case

1. Copy a case in `cases.js` and paste it at the **end** of `CASES`. Adding to the end keeps the schedule for earlier days the same.
2. Write exactly six findings, vaguest first and most telling last.
3. Run `node check-cases.js`.

Cases play in file order, one per day, and loop after the last one.

## Hosting

GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.

Visits are counted with Cloudflare Web Analytics. The snippet is at the bottom of `index.html`, and the dashboard is in the Cloudflare account that owns the token. The About page on the site describes this to players.

## Disclaimer

For study and fun only. This is not medical advice. Follow your local protocols and medical direction.
