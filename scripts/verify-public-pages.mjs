// Every public page: no WCAG A or AA violations, no sideways scroll and no cut off headlines on a phone,
// at 200% zoom of a 1280 wide window, and at 320 wide (400% zoom).
// Only the local checkout is served. Every other host is blocked.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { serveCheckout, TEST_ORIGIN } from './scorecard-test-helpers.mjs';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SIZES = [{ width: 390, height: 844 }, { width: 640, height: 400 }, { width: 320, height: 640 }];
const pages = (await readdir('.')).filter(name => name.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(name));
assert.ok(pages.includes('index.html') && pages.includes('ffm-scorecard.html'), 'run this from the repository root');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
const problems = [];
try {
  await Promise.all(SIZES.map(async viewport => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    await serveCheckout(context);
    const page = await context.newPage();
    for (const name of pages) {
      const where = `${name} at ${viewport.width}`;
      await page.goto(`${TEST_ORIGIN}/${name}`, { waitUntil: 'load' });
      if (name === 'index.html' || name === 'ffm-scorecard.html') await page.locator('[data-start]').waitFor();
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (extra > 0) problems.push(`${where}: ${extra}px of sideways scroll`);
      const clipped = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h1 span')].filter(node => {
        const range = document.createRange(); range.selectNodeContents(node);
        return node.getClientRects().length && range.getBoundingClientRect().right > innerWidth + 1;
      }).map(node => node.textContent.trim().slice(0, 40)));
      if (clipped.length) problems.push(`${where}: headline runs off the screen: ${clipped.join(' | ')}`);
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      for (const v of violations) problems.push(`${where}: ${v.id} on ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
    }
    await context.close();
  }));
} finally { await browser.close(); }
assert.deepEqual(problems, [], 'public page problems');
console.log(`${pages.length} public pages passed at ${SIZES.map(s => s.width).join(', ')} wide`);
