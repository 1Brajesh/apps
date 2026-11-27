# apps.brajesh.com

A bookshelf of every site and app Brajesh has built. Each book's cover is a screenshot of the live site. Hover for a short description, and click or tap to read more and open the site. Sort by category or A–Z.

- **Live:** https://apps.brajesh.com (also https://apps.engineerbk.workers.dev)
- **Hosting:** Cloudflare Worker `apps`, static files only (`public/`)
- **Deploy:** `npx wrangler deploy` (or `npm run deploy`)
- **Refresh cover screenshots:** `npm install`, then `npm run shots`. Add names to retake just those, for example `npm run shots -- poems timer`.

See `NOTES.md` for how the page works and how to add a site.
