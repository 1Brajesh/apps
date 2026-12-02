# apps.brajesh.com: Claude's project memory

Read `NOTES.md` first. It has the design decisions, the shelf lineup, how to add a site, gotchas and the deploy log. Keep it updated after every change.

- **What:** a public bookshelf of all of Brajesh's sites (18), for visitors and for quick access. Live at https://apps.brajesh.com.
- **Where:** this folder is `~/Documents/Coding/appslist`. The GitHub repo is `git@github.com:1Brajesh/apps.git` (a different name). Cloudflare Worker `apps`.
- **Deploy:** `npx wrangler deploy`. There's no build step: `public/index.html` is the whole bookshelf. `worker/` serves only the private `/stats` page (password) and its `/api/stats`.
- **User decisions:** real screenshot covers (drawn covers for sign-in-only apps), titles only on covers, descriptions on hover or click, category / A–Z sort, both KungFu games. The user picked the name "apps". They rejected pattern covers with printed descriptions.
- **Memory rule (from the user):** save everything about this project in this folder (this file, NOTES.md and the appslist project memory), not in the parent Coding folder's memory.

## Where we left off (2026-11-27)
The user called the first live version "a nice start." Then a GitHub book was added that opens a shelf of 15 GitHub Pages sites (see NOTES.md). **Open task:** the user will come back to sort those sites into real shelves. Other possible next steps:
- Swap the drawn covers of private apps for real screenshots from inside them (the user would need to send these).
- Give Music and Travel brajesh.com subdomains (they're on workers.dev now).
- Re-run `npm run shots` when sites change.
