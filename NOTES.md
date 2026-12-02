# apps.brajesh.com: project notes

## What it is
A public showcase and launcher for all of Brajesh's sites. It's for visitors (to show what Brajesh has built) and for Brajesh (quick access).
Named by the user: apps.brajesh.com. Started 2026-11-27.

## Files
- `public/index.html`: the whole page (HTML, CSS and JS in one file). The site list is the `BOOKS` array in the script; shelf order is `CATS`.
- `public/img/`: cover screenshots (JPEG, about 640px tall for phone shots, 1000px wide for games).
- `scripts/shoot.mjs`: retakes screenshots with the installed Google Chrome via playwright-core, then converts them with macOS `sips`.
- `mocks/bookshelf.html`: the approved mock, one self-contained file with images embedded as data URIs. Kept for reference.
- `wrangler.toml`: Worker `apps`, custom domain apps.brajesh.com, assets from `public/`.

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
3. Deploy.

## Gotchas
- The page sets `[hidden] { display: none !important; }`. Without it, the closed detail card (`.overlay`, display: grid) still blocks every click.
- The Claude artifact preview didn't show the images (served as separate files). The real site and the self-contained mock are fine.

## Where we left off
2026-11-27: first version live, then the GitHub shelf (15 Pages sites behind a GitHub book) was added. The user will sort those sites into real shelves later. The user called it "a nice start."
2026-12-01: added Tonight (girlfriend) and removed votingBot. The user asked about visitor stats per app. Options are under "Stats" below. See CLAUDE.md for possible next steps.

## Stats: Cloudflare Web Analytics (set up 2026-12-01)
Every site on the shelf now reports visits to Cloudflare Web Analytics (free, no cookies). Open Cloudflare dashboard → Analytics & Logs → Web Analytics.
- **Already on (auto-install, set up earlier):** the zones brajesh.com (all its subdomains), drbbsingh.com, sinkit.in, stocksf.in, therais.in, talktowo.men. Cloudflare injects the beacon itself. These run in "lite" mode, which excludes EU visitor data.
- **Added by hand on 2026-12-01, all using the brajesh.com site's token `c963733710524fcdb9ec0ed31d7e979e`:**
  - kungfu.brajesh.com: it's Cloudflare **Pages**, and auto-install doesn't reach Pages. The snippet is in `kungfu/index.html`.
  - music and travel (*.workers.dev has no zone to auto-install on): `music/public/index.html` + `login.html`, `travel/apps/web/index.html`.
  - All 13 GitHub Pages repos: every HTML page. **bookbot** in `build/template.html` too. **health** inside `page()` in `build.py` (single quotes escaped `\'` because it's in an f-string). **tripsplan** has no HTML, so the snippet is in `_includes/head-custom.html` (the Primer theme's head hook). New Stockbot report pages made by its bot won't carry the snippet, but its index does.
  - So all these hosts show up under the **brajesh.com** site in the dashboard. Filter or group by Host.
- The API token (`CLOUDFLARE_API_TOKEN`) can **read** Web Analytics (site list + GraphQL `rumPageloadEventsAdaptiveGroups` by `requestHost`) but **can't create** sites. That's why the hand-added hosts reuse the brajesh.com token.
- Testing gotcha: this Mac's DNS (10.2.0.1, looks like a VPN ad blocker) blocks `static.cloudflareinsights.com`. Test with Chrome `--host-resolver-rules=MAP static.cloudflareinsights.com 104.16.80.73, MAP cloudflareinsights.com 104.16.80.73`.
- GitHub repo Insights → Traffic only counts repo page views, not Pages visitors.
- Possible next step: a stats page on apps.brajesh.com fed by the GraphQL API (the Worker would need a read token as a secret; decide whether it's public or private).

## Deploy log
- 2026-11-27: first deploy, Worker `apps` on apps.brajesh.com (version bd99a81f). Checked: page and images return 200.
- 2026-11-27: GitHub book + drawer shelf of 15 GitHub Pages sites (version 37868e53). Checked: page and gh-* images return 200.
- 2026-12-01: added Tonight, removed votingBot (version dcfdeca5). Checked: Tonight is on the live page, votingBot is gone, and girlfriend.jpg returns 200.
