// The four shared link preview pages: their own preview image, a redirect carrying only the stage, no dashes in copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STAGE_KEYS, STAGE_NAMES } from '../src/shareCard.js';
import { pageHTML } from '../scripts/build-share-previews.mjs';

const root = new URL('../', import.meta.url);
const meta = (html, attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];
const DASH = /[-‐-―−]/;

for (const key of STAGE_KEYS) {
  test(`s/${key}.html previews the ${STAGE_NAMES[key]} image and sends visitors to the scorecard with the stage only`, async () => {
    const html = await readFile(new URL(`s/${key}.html`, root), 'utf8');
    assert.equal(html, pageHTML(key), 'committed page matches the generator; rerun scripts/build-share-previews.mjs');
    const image = `https://financialflightmode.com/assets/share/${key}.png`;
    assert.equal(meta(html, 'property', 'og:image'), image);
    assert.equal(meta(html, 'name', 'twitter:image'), image);
    assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image');
    assert.equal(meta(html, 'http-equiv', 'refresh'), `0; url=/?ref=share&amp;stage=${key}`);
    assert.match(html, new RegExp(`window\\.location\\.replace\\("/\\?ref=share&stage=${key}"\\)`));
    const copy = [meta(html, 'property', 'og:title'), meta(html, 'property', 'og:description'), meta(html, 'property', 'og:image:alt'), html.match(/<title>(.*)<\/title>/)[1], html.match(/<p>(.*?)<a/)[1]];
    // Pre-Flight is the one approved hyphenated brand name (founder decision 2026-11-30).
    for (const line of copy) assert.doesNotMatch(line.replace(/Pre-Flight/g, ""), DASH, line);
    assert.match(copy[0], new RegExp(STAGE_NAMES[key]));
    const png = await readFile(new URL(`assets/share/${key}.png`, root));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  });
}
