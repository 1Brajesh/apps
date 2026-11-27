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
- Real screenshots: poems, timer, chess, theraisin, globe, stocksfin, sinkit (file `mem.jpg`), drbbsingh, starwake, kungfu, kungfu2. KungFu's screenshot is mid-match (the script clicks "Local 2P").
- Travel: a screenshot of `../travel/mockups/arc/trip-arcs.html`, zoomed onto the map (`zoom: 1.9`).
- Drawn covers (in the `ART` object) for the private apps, whose front page is just a sign-in:
  - affirmations: an affirmation in fullscreen style
  - speeches: a rehearsal view with a clock
  - bachata: footprints for the basic side step, 1-2-3-tap
  - moving (Relocate): a cosmos with Miami, Medellín and Bucharest around a North Star
  - music: the real song cover `music/covers/mafia-night-mode.jpg` with a record behind it. The other two files in that folder are empty.
- Idea: if the user sends screenshots from inside the private apps, swap them in for the drawn covers.

## Shelves (17 sites + GitHub shelf of 15)
- Writing & speaking: Brajesh Poems, Speech Manager (private), Speech Timer
- Games: Starwake, KungFu, KungFu 2, Chess Board, TheRaisin
- Practice & play: Affirmations, Bachata and Music (all private)
- Maps & the world: World Resource Globe, Travel (private), Relocate (private)
- Money & memory: StocksFin (invite-only), SinkIt (sinkit.in; the repo is called `mem`)
- Family: Dr. Bir Bahadur Singh (memorial)

### GitHub shelf (added 2026-11-27, not sorted yet)
A 7th shelf, "GitHub", holds one book, **GitHub**. Clicking it opens a drawer shelf ("On GitHub") below with 15 GitHub Pages sites (the `GH` array; `toggleDrawer()`). The user wanted to just *see* them for now and will sort them into real shelves later.
- At 1brajesh.github.io/<repo>: miamievents, movieBot, bookbot, relocation (not the same as Relocate/moving), health, Stockbot, restaurantBot, votingBot, futurepredictions, grokcarbot, tripsplan.
- On their own domains: cowpea (cowpea.org), paintest (paintest.org), healyourpain (healyourpa.in), ZPN (endpa.in, **down** on 2026-11-27, so it has a drawn "Offline" cover).
- Covers are `img/gh-*.jpg` (jobs in `shoot.mjs`). The detail card shows a link to each repo (`repo` field).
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
2026-11-27: first version live, then the GitHub shelf (15 Pages sites behind a GitHub book) was added. The user will sort those sites into real shelves later. The user called it "a nice start." No open task. See CLAUDE.md for possible next steps.

## Deploy log
- 2026-11-27: first deploy, Worker `apps` on apps.brajesh.com (version bd99a81f). Checked: page and images return 200.
- 2026-11-27: GitHub book + drawer shelf of 15 GitHub Pages sites (version 37868e53). Checked: page and gh-* images return 200.
