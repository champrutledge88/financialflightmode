// Renders every <section class="card"> in cards.html to png/<id>.png at 1080x1350.
// Usage: node docs/content/evergreen-infographics/render.mjs
// Set CHROMIUM_PATH to use a specific Chromium binary.
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(here, 'cards.html')).href);
await page.evaluate(() => document.fonts.ready);
const ids = await page.$$eval('section.card', (els) => els.map((e) => e.id));
for (const id of ids) {
  await page.locator(`[id="${id}"]`).screenshot({ path: path.join(here, 'png', `${id}.png`) });
  console.log('rendered', id);
}
await browser.close();
