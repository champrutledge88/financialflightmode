// Renders every <section class="card"> in an HTML file to PNGs at 1080x1350.
// Usage:
//   node docs/content/evergreen-infographics/render.mjs              (cards.html -> png/)
//   node docs/content/evergreen-infographics/render.mjs steps.html   (steps.html -> png/steps/)
// Set CHROMIUM_PATH to use a specific Chromium binary.
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] || 'cards.html';
const outDir = file === 'cards.html' ? path.join(here, 'png') : path.join(here, 'png', path.basename(file, '.html'));
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(here, file)).href);
await page.evaluate(() => document.fonts.ready);
const ids = await page.$$eval('section.card', (els) => els.map((e) => e.id));
for (const id of ids) {
  await page.locator(`[id="${id}"]`).screenshot({ path: path.join(outDir, `${id}.png`) });
  console.log('rendered', id);
}
await browser.close();
