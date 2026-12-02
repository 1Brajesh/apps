// Retakes the cover screenshots into public/img/. Run: npm run shots
// Uses the installed Google Chrome. macOS only (sips converts PNG to JPEG).
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = path.join(root, '.shots');
const outDir = path.join(root, 'public', 'img');
mkdirSync(tmp, { recursive: true });

const phone = { viewport: { width: 400, height: 600 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' };
const wide = { viewport: { width: 1000, height: 640 }, deviceScaleFactor: 1.5 };

// [image name, url, viewport]. Private apps (speeches, affirmations, bachata, moving, music) use drawn covers in index.html.
const jobs = [
  ['poems', 'https://brajesh.com', phone],
  ['timer', 'https://timer.brajesh.com', phone],
  ['chess', 'https://chess.brajesh.com', phone],
  ['theraisin', 'https://therais.in', phone],
  ['globe', 'https://globe.brajesh.com', phone],
  ['stocksfin', 'https://stocksf.in', phone],
  ['mem', 'https://sinkit.in', phone],
  ['drbbsingh', 'https://drbbsingh.com', phone],
  ['travel', 'file://' + path.resolve(root, '../travel/mockups/arc/trip-arcs.html'), phone],
  ['starwake', 'https://starwake.brajesh.com', wide],
  ['kungfu2', 'https://kungfu2.brajesh.com', wide],
  ['kungfu', 'https://kungfu.brajesh.com', wide],
  ['girlfriend', 'https://talktowo.men', phone],  // Tonight: its front page is the sign-up page
  // GitHub Pages sites, shown on the GitHub shelf (endpa.in is down, so ZPN has a drawn cover)
  ['gh-miamievents', 'https://1brajesh.github.io/miamievents/', phone],
  ['gh-moviebot', 'https://1brajesh.github.io/movieBot/', phone],
  ['gh-bookbot', 'https://1brajesh.github.io/bookbot/', phone],
  ['gh-relocation', 'https://1brajesh.github.io/relocation/', phone],
  ['gh-health', 'https://1brajesh.github.io/health/', phone],
  ['gh-stockbot', 'https://1brajesh.github.io/Stockbot/', phone],
  ['gh-restaurantbot', 'https://1brajesh.github.io/restaurantBot/', phone],
  ['gh-futurepredictions', 'https://1brajesh.github.io/futurepredictions/', phone],
  ['gh-grokcarbot', 'https://1brajesh.github.io/grokcarbot/', phone],
  ['gh-tripsplan', 'https://1brajesh.github.io/tripsplan/', phone],
  ['gh-cowpea', 'https://cowpea.org', phone],
  ['gh-paintest', 'https://paintest.org', phone],
  ['gh-healyourpain', 'https://healyourpa.in', phone],
];
const only = process.argv.slice(2);

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
await Promise.all(jobs.filter(([n]) => !only.length || only.includes(n)).map(async ([name, url, opts]) => {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(2500);
    if (name === 'kungfu') {  // start a match so the cover shows gameplay, not the menu
      await page.getByText('Local 2P').click({ timeout: 2000 }).catch(() => page.mouse.click(500, 290));
      await page.waitForTimeout(3500);
    }
    if (name === 'starwake' || name === 'kungfu2') { await page.keyboard.press('Enter'); await page.waitForTimeout(2500); }
    const png = path.join(tmp, name + '.png');
    await page.screenshot({ path: png });
    const size = opts === wide ? '1000' : '640';
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '72', '-Z', size, png, '--out', path.join(outDir, name + '.jpg')], { stdio: 'ignore' });
    console.log('ok  ', name);
  } catch (e) {
    console.log('FAIL', name, e.message.split('\n')[0]);
  }
  await ctx.close();
}));
await browser.close();
