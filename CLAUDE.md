# apps.brajesh.com: Claude's project memory

Read `NOTES.md` first. It has the design decisions, the shelf lineup, how to add a site, gotchas and the deploy log. Keep it updated after every change.

- **What:** a public bookshelf of all of Brajesh's sites (18), for visitors and for quick access. Live at https://apps.brajesh.com.
- **Where:** this folder is `~/Documents/Coding/appslist`. The GitHub repo is `git@github.com:1Brajesh/apps.git` (a different name). Cloudflare Worker `apps`.
- **Deploy:** `npx wrangler deploy`. There's no build step: `public/index.html` is the whole bookshelf. `worker/` serves only the private `/stats` page (password) and its `/api/stats`.
- **User decisions:** real screenshot covers (drawn covers for sign-in-only apps), titles only on covers, descriptions on hover or click, category / A–Z sort, both KungFu games. The user picked the name "apps". They rejected pattern covers with printed descriptions.
- **Memory rule (from the user):** save everything about this project in this folder (this file, NOTES.md and the appslist project memory), not in the parent Coding folder's memory.

## Where we left off (2026-12-03)
- 2026-12-01: added **Tonight** (talktowo.men, repo `girlfriend`) to Practice & play and removed votingBot (the repo was deleted). The GitHub shelf has 14 sites.
- 2026-12-01/02: **visitor stats.** Cloudflare Web Analytics now counts every site on the shelf (auto-install on proxied zones, plus 6 manual sites with their own tokens for kungfu, music/travel, the GitHub Pages sites, cowpea, paintest and healyourpa.in). There's a private page at **apps.brajesh.com/stats** (password `orchid`, chosen by the user). Details: NOTES.md "Stats page" and "Web Analytics coverage".
- 2026-12-22: on /stats, clicking a site now shows its own visits-over-time chart (with hover and a table) for the chosen period.
- Nothing outstanding: everything is committed, pushed and deployed.

**Open task:** the user will sort the 14 GitHub sites into real shelves. Other possible next steps:
- New Stockbot report pages (made by its bot) don't carry the analytics snippet. The bot's template would need it.
- Swap the drawn covers of private apps for real screenshots from inside them (the user would need to send these).
- Give Music and Travel brajesh.com subdomains (they're on workers.dev now). If they move, their Web Analytics site/token must change too.
- Re-run `npm run shots` when sites change.
