# apps.brajesh.com: project notes

## What it is
A public showcase and launcher for all of Brajesh's sites. It's for visitors (to show what Brajesh has built) and for Brajesh (quick access).
Named by the user: apps.brajesh.com. Started 2026-11-27.

## Files
- `public/index.html`: the whole page (HTML, CSS and JS in one file). The site list is the `BOOKS` array in the script; shelf order is `CATS`.
- `public/img/`: cover screenshots (JPEG, about 640px tall for phone shots, 1000px wide for games).
- `scripts/shoot.mjs`: retakes screenshots with the installed Google Chrome via playwright-core, then converts them with macOS `sips`.
- `mocks/bookshelf.html`: the approved mock, one self-contained file with images embedded as data URIs. Kept for reference.
- `worker/index.js` + `worker/stats.html`: the private /stats page and its API (see "Stats page" below). Everything else is static.
- `wrangler.toml`: Worker `apps`, custom domain apps.brajesh.com, assets from `public/`. Only `/stats*` and `/api/*` run the Worker. There's a login rate-limit binding and secrets.

## Design decisions (from the user)
- Bookshelf look. Books stand cover-out on wooden shelves.
- Covers are **real images of each app**, or creative alternatives where the app is behind a sign-in. **Titles only on the covers, no descriptions.**
- **Descriptions show on hover (desktop) or on click/tap**, which opens a card with the description, address, a private note and an "Open site" button.
- **Sort switch: by category or A–Z.** Books slide to their new places (FLIP animation). The choice is remembered in localStorage.
- Both KungFu games are shown.
- The user rejected the first mock (colored pattern covers with descriptions printed on them).

## Covers
- Real screenshots: tonight (its sign-up page, file `girlfriend.jpg`, zoomed 1.25 from the top-left so the "Get started" button doesn't sit under the title), poems, timer, chess, theraisin, globe, stocksfin, sinkit (file `mem.jpg`), drbbsingh, starwake, kungfu, kungfu2. KungFu's screenshot is mid-match (the script clicks "Local 2P").
- Travel: a screenshot of `../travel/mockups/arc/trip-arcs.html`, zoomed onto the map (`zoom: 1.9`).
- Drawn covers (in the `ART` object) for the private apps, whose front page is just a sign-in:
  - affirmations: an affirmation in fullscreen style
  - speeches: a rehearsal view with a clock
  - bachata: footprints for the basic side step, 1-2-3-tap
  - moving (Relocate): a cosmos with Miami, Medellín and Bucharest around a North Star
  - music: the real song cover `music/covers/mafia-night-mode.jpg` with a record behind it. The other two files in that folder are empty.
- Idea: if the user sends screenshots from inside the private apps, swap them in for the drawn covers.

## Shelves (18 sites + GitHub shelf of 14)
- Writing & speaking: Brajesh Poems, Speech Manager (private), Speech Timer
- Games: Starwake, KungFu, KungFu 2, Chess Board, TheRaisin
- Practice & play: Affirmations, Bachata and Music (all private), Tonight (talktowo.men; the repo and Worker are called `girlfriend`, and girlfriend.brajesh.com redirects there. Free email sign-up, so it isn't marked private.)
- Maps & the world: World Resource Globe, Travel (private), Relocate (private)
- Money & memory: StocksFin (invite-only), SinkIt (sinkit.in; the repo is called `mem`)
- Family: Dr. Bir Bahadur Singh (memorial)

### GitHub shelf (added 2026-11-27, not sorted yet)
A 7th shelf, "GitHub", holds one book, **GitHub**. Clicking it opens a drawer shelf ("On GitHub") below with 14 GitHub Pages sites (15 until votingBot was removed) (the `GH` array; `toggleDrawer()`). The user wanted to just *see* them for now and will sort them into real shelves later.
- At 1brajesh.github.io/<repo>: miamievents, movieBot, bookbot, relocation (not the same as Relocate/moving), health, Stockbot, restaurantBot, futurepredictions, grokcarbot, tripsplan.
- On their own domains: cowpea (cowpea.org), paintest (paintest.org), healyourpain (healyourpa.in), ZPN (endpa.in, **down** on 2026-11-27, so it has a drawn "Offline" cover).
- Covers are `img/gh-*.jpg` (jobs in `shoot.mjs`). The detail card shows a link to each repo (`repo` field).
- votingBot ("Ballot, Caveman Edition") was removed on 2026-12-01: the user deleted the repo, and the repo and its Pages site now return 404.
- The `health` repo is a personal supplement list. The user said to add everything anyway.

Left off on purpose: ideas.sinkit.in, ideas.stocksf.in, simulation-globe-staging, kungfu-relay, stocksfin and stocksfin-beta (shown as one book, stocksf.in).
Music and Travel are reachable only at *.engineerbk.workers.dev. Giving them music./travel.brajesh.com addresses would look cleaner on the shelf.

## Adding a site
1. Add an entry to `BOOKS` in `public/index.html`: `id`, `title`, `cat` (one of `CATS`), `url`, `addr`, `desc`, `h` (book height 0.9–1). Then add either `img` (with an optional `pos` crop and `zoom`) or `art` (a key in `ART`), plus `private: true` if it needs a sign-in.
2. For a screenshot cover, add the site to `jobs` in `scripts/shoot.mjs` and run `npm run shots -- <name>`.
3. Add it to `APPS` in `worker/stats.html` (its hosts, or `repo` for a 1brajesh.github.io site).
4. Deploy.

## Gotchas
- The page sets `[hidden] { display: none !important; }`. Without it, the closed detail card (`.overlay`, display: grid) still blocks every click.
- The Claude artifact preview didn't show the images (served as separate files). The real site and the self-contained mock are fine.

## Where we left off
2026-11-27: first version live, then the GitHub shelf. The user called it "a nice start."
2026-12-01: added Tonight, removed votingBot.
2026-12-02: Web Analytics on every site, plus the private /stats page (password `orchid`). Shut down 2026-12-03 with nothing outstanding. The open task is still sorting the GitHub shelf. See CLAUDE.md for next steps.

## Stats page: apps.brajesh.com/stats (built 2026-12-02)
- Private, password only (the user chose this). `worker/index.js` + `worker/stats.html` (imported as text, **not** in `public/`). `wrangler.toml` sends only `/stats`, `/stats/*` and `/api/*` to the Worker; the bookshelf stays static.
- Sign-in (password `orchid`, set by the user 2026-12-02): the sign-in response renders the stats page directly (no redirect), sets a SameSite=Lax cookie, and embeds the token in a `stats-token` meta tag. The page keeps it in localStorage and sends it as `Authorization: Bearer` (fallback for browsers that drop the cookie; the user saw the password window come back after the Strict-cookie version). the password check compares letters and digits only, case-insensitive: dashes, spaces and capitals are ignored (added 2026-12-02 after the user got "That isn't the password" repeatedly). POST `/stats/login` sets the `__Host-stats` cookie (`exp.HMAC`, 30 days, HttpOnly/Secure/SameSite=Strict). The HMAC key is STATS_SESSION_KEY plus STATS_PASSWORD, so changing the password signs everyone out. Rate limit: 5 tries a minute per IP (`LOGIN_LIMIT` binding). `/stats/logout` signs out.
- Secrets: `STATS_PASSWORD` (= orchid), `STATS_SESSION_KEY` (set), `CF_ANALYTICS_TOKEN` (set 2026-12-02: a read-only token the user made, Account Analytics Read only). Local dev: `.dev.vars` (gitignored).
- API: `/api/stats?range=24h|7d|30d|90d` returns rows by (day or hour, host), plus GitHub rows by path. `/api/stats/detail?range=&hosts=a,b&repo=X` returns top pages, referrers, countries and devices. GraphQL dataset `rumPageloadEventsAdaptiveGroups` (count = page views, sum.visits = visits). The max range is about 13 weeks. Answers are edge-cached for 5 minutes.
- Charts: `makeChart(box)` in `stats.html` draws one visits-over-time chart (hover, arrow keys, resize via one shared ResizeObserver). It is used for the all-sites chart and, since 2026-12-22, for each site: clicking a row shows that site's own chart and a "Show as a table" view (its `series` comes from `/api/stats`, no extra fetch), above its top pages, referrers, countries and devices. It follows the period buttons.
- The page maps hosts to shelf names with the `APPS` list in `stats.html`. **Keep it in step with BOOKS/GH when adding a site.** Unknown hosts still show, tagged "not on the shelf".

## Web Analytics coverage
- **Working (auto-install on proxied zones):** brajesh.com and all its Worker subdomains, drbbsingh.com, sinkit.in, stocksf.in, therais.in, talktowo.men (and girlfriend.brajesh.com).
- **Manual sites (made by the user in the dashboard on 2026-12-02), each with its own snippet token:**
  - `kungfu.brajesh.com` → `90293eed…` (kungfu is Cloudflare Pages, which auto-install doesn't reach)
  - `engineerbk.workers.dev` → `195a6a6b…` (music + travel; a token covers subdomains of its host)
  - `1brajesh.github.io` → `28c2e111…` (all 10 Pages repos under that host)
  - `cowpea.org` → `811df73b…`, `paintest.org` → `58ff4631…`, `healyourpa.in` → `cba9e03b…`
  - Checked 2026-12-02: every site's beacon gets 204 from cloudflareinsights.com in real Chrome.
  - History: on 2026-12-01 these first got the brajesh.com auto-install token. The collector answers 404/CORS for that, because a token only accepts its own host. New manual sites take about 1–2 minutes before their token is accepted.
- To list sites/tokens: `GET /accounts/<id>/rum/site_info/list` with `CLOUDFLARE_API_TOKEN` (it can read but not create).
- Where the snippets live: `kungfu/index.html`; `music/public/index.html` + `login.html`; `travel/apps/web/index.html` (deploy: `npx pnpm@9.15.4 build`, then `npx pnpm@9.15.4 --filter @travel/worker run deploy`; the root `pnpm deploy` script breaks on pnpm 9); in each GitHub repo, every HTML page. **bookbot** also in `build/template.html`; **health** also in `page()` in `build.py` (quotes escaped `\'`); **tripsplan** in `_includes/head-custom.html`; **healyourpain** publishes from branch `main` (not master).
- Testing gotcha: this Mac's DNS (10.2.0.1, a VPN ad blocker) blocks `static.cloudflareinsights.com`. Use Chrome `--host-resolver-rules=MAP static.cloudflareinsights.com 104.16.80.73, MAP cloudflareinsights.com 104.16.80.73`. To check a beacon is accepted, POST the captured payload to the collector: 204 = good, 404 = token or host mismatch.
- GitHub repo Insights → Traffic only counts repo page views, not Pages visitors.

## Deploy log
- 2026-11-27: first deploy, Worker `apps` on apps.brajesh.com (version bd99a81f). Checked: page and images return 200.
- 2026-11-27: GitHub book + drawer shelf of 15 GitHub Pages sites (version 37868e53). Checked: page and gh-* images return 200.
- 2026-12-01: added Tonight, removed votingBot (version dcfdeca5). Checked: Tonight is on the live page, votingBot is gone, and girlfriend.jpg returns 200.
- 2026-12-02: added the Worker + private /stats page (version a9b83a82). Checked: shelf and images 200, /api/stats 401 without sign-in, wrong password 401, sign-in works. CF_ANALYTICS_TOKEN set later that day; the live API returns data.
- 2026-12-22: added a per-site visits-over-time chart to the /stats detail rows (version b7d754ec). Checked locally with real data in headless Chrome: site chart, hover, range switch, main chart, no console errors.
