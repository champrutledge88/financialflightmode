// Share My Stage, the usefulness rating, proof lines, and a captured network log of one full run.
// Synthetic answers only. Every host except the local checkout is blocked; blocked requests are still logged.
//   SCORECARD_BROWSER=webkit   run in the Safari engine (default Chromium)
//   SCORECARD_EVIDENCE_DIR     output folder (default test-results/share-and-proof)
import { chromium, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { serveCheckout, STEP_FILLERS, TEST_ORIGIN, sampleAmountStrings } from './scorecard-test-helpers.mjs';

const out = process.env.SCORECARD_EVIDENCE_DIR || 'test-results/share-and-proof';
await mkdir(out, { recursive: true });
const engine = process.env.SCORECARD_BROWSER === 'webkit' ? 'webkit' : 'chromium';
const browser = engine === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
const amounts = sampleAmountStrings();
const MONEY_OR_PERCENT = /\$|%/;
const checks = {};
const network = [];

// Records every canvas fillText, the copied link and the native share payload, without real system dialogs.
const instrument = () => {
  window.__drawn = [];
  const fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { window.__drawn.push(String(text)); return fill.call(this, text, ...rest); };
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.__copied = text; } } });
  navigator.canShare = data => Boolean(data?.files?.length);
  navigator.share = async data => { window.__shared = { url: data.url, title: data.title, text: data.text, files: (data.files || []).map(f => ({ name: f.name, type: f.type, size: f.size })) }; };
};
const events = page => page.evaluate(() => (window.dataLayer || []).filter(e => e[0] === 'event').map(e => ({ name: e[1], params: Object.fromEntries(Object.entries(e[2] || {}).filter(([k]) => k !== 'send_to')) })));
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
async function axe(page, label) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const issues = r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }));
  assert.deepEqual(issues, [], `${label}: accessibility issues`);
  (checks.axe ||= []).push(label);
}
async function runFlow(page) {
  await page.locator('[data-start]').click();
  for (let i = 0; i < 9; i++) { await STEP_FILLERS[i](page); await page.locator('[data-next]').click(); }
  await page.locator('[data-save-report]').waitFor();
}
async function newContext(width, extra = {}) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 1000 }, reducedMotion: 'reduce', acceptDownloads: true, ...extra });
  await serveCheckout(context, network);
  await context.addInitScript(instrument);
  return context;
}

try {
  for (const width of [390, 1280]) {
    const context = await newContext(width);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(TEST_ORIGIN + '/');
    await page.locator('[data-start]').waitFor();
    assert.equal(await page.locator('.hero-proof, .share-arrival').count(), 0, 'no proof or arrival line by default');
    await runFlow(page);
    assert.equal(await page.locator('.report-testimonial').count(), 0, 'no testimonial by default');

    // C1. Share My Stage
    const open = page.locator('[data-share-open]');
    assert.equal(await open.textContent(), 'Share My Stage');
    await open.click();
    assert.equal(await open.getAttribute('aria-expanded'), 'true');
    const preview = page.locator('[data-share-preview]');
    await page.waitForFunction(() => document.querySelector('[data-share-preview]').naturalWidth > 0);
    assert.deepEqual(await preview.evaluate(i => [i.naturalWidth, i.naturalHeight]), [1080, 1350]);
    let drawn = await page.evaluate(() => window.__drawn.splice(0));
    assert.ok(drawn.includes('CRUISE CONTROL') && drawn.includes('75') && drawn.includes('Stop drifting. Start flying.') && drawn.includes('financialflightmode.com'), drawn.join('|'));
    for (const t of drawn) { assert.doesNotMatch(t, MONEY_OR_PERCENT, t); for (const a of amounts) assert.ok(!t.includes(a), `card drew ${a}`); }
    assert.doesNotMatch(await preview.getAttribute('alt'), MONEY_OR_PERCENT);
    await page.locator('#report-share').screenshot({ path: `${out}/${engine}-${width}-share-panel.png`, scale: 'css' });
    await page.locator('[data-share-hide-score]').check();
    drawn = await page.evaluate(() => window.__drawn.splice(0));
    assert.ok(!drawn.includes('75') && !drawn.includes('out of 100'), 'Hide my score removes the score from the card');
    await page.locator('input[name="shareFormat"][value="story"]').check();
    await page.waitForFunction(() => document.querySelector('[data-share-preview]').naturalHeight === 1920);
    checks.hideScore = true; checks.storySize = [1080, 1920];

    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-share-download]').click()]);
    assert.equal(download.suggestedFilename(), 'ffm-flight-check-cruise-story.png');
    const file = `${out}/${engine}-${width}-share-card-story-hidden-score.png`;
    await download.saveAs(file);
    const png = await readFile(file);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1080, 1920]);
    await page.locator('[data-share-hide-score]').uncheck();
    await page.locator('input[name="shareFormat"][value="feed"]').check();
    const [feed] = await Promise.all([page.waitForEvent('download'), page.locator('[data-share-download]').click()]);
    await feed.saveAs(`${out}/${engine}-${width}-share-card-feed.png`);

    await page.locator('[data-share-copy]').click();
    await page.waitForFunction(() => window.__copied);
    assert.equal(await page.evaluate(() => window.__copied), 'https://financialflightmode.com/s/cruise.html');
    await page.locator('[data-share-native]').click();
    await page.waitForFunction(() => window.__shared);
    const shared = await page.evaluate(() => window.__shared);
    assert.equal(shared.url, 'https://financialflightmode.com/s/cruise.html');
    assert.deepEqual(shared.files.map(f => [f.name, f.type]), [['ffm-flight-check-cruise.png', 'image/png']]);
    assert.doesNotMatch(shared.text + shared.title, MONEY_OR_PERCENT);
    checks.share = { copiedLink: true, nativeShareWithImage: true, download: true };

    // C2. Usefulness rating
    const stars = page.locator('.rating-stars button');
    assert.equal(await stars.count(), 5);
    for (const box of await stars.evaluateAll(bs => bs.map(b => b.getBoundingClientRect()))) assert.ok(box.width >= 44 && box.height >= 44, 'star targets are at least 44 px');
    assert.equal(await stars.nth(3).getAttribute('aria-label'), '4 out of 5');
    await axe(page, `${engine} ${width} Flight Report with share panel and rating`);
    await page.locator('.report-rating').scrollIntoViewIfNeeded();
    await stars.nth(2).hover();
    await page.locator('.report-rating').screenshot({ path: `${out}/${engine}-${width}-rating-stars.png`, scale: 'css' });
    await stars.nth(3).click();
    assert.equal(await page.locator('[data-rating-thanks]').innerText(), 'Thanks. That helps us make it better.');
    assert.equal(await page.evaluate(() => document.activeElement?.hasAttribute('data-rating-thanks')), true, 'focus moves to the thanks line');
    assert.equal(await page.locator('.rating-stars').count(), 0);
    assert.deepEqual(await page.evaluate(() => ({ local: localStorage.length, session: Object.keys(sessionStorage), flag: sessionStorage.getItem('ffm_report_rated') })), { local: 0, session: ['ffm_report_rated'], flag: '1' }, 'only the rated flag is stored');
    await page.locator('.report-rating').screenshot({ path: `${out}/${engine}-${width}-rating-thanks.png`, scale: 'css' });
    assert.ok(await noOverflow(page));

    const ev = await events(page);
    const pick = name => ev.filter(e => e.name === name).map(e => e.params);
    assert.deepEqual(pick('share_open'), [{ stage_key: 'cruise' }]);
    assert.deepEqual(pick('share_complete'), [{ method: 'download' }, { method: 'download' }, { method: 'copy' }, { method: 'native' }]);
    assert.deepEqual(pick('report_rating'), [{ rating: 4 }]);
    // gtag.js is blocked here, so check the queue it would send: no entered amount in any event parameter.
    for (const e of ev) for (const a of amounts) assert.ok(!JSON.stringify(e.params).includes(a), `${e.name} carries ${a}`);
    checks[`events${width}`] = ev.filter(e => /share|rating/.test(e.name));

    // The stars do not ask twice in one session.
    await page.goto(TEST_ORIGIN + '/');
    await runFlow(page);
    assert.equal(await page.locator('.report-rating').count(), 0, 'no second rating request this session');
    checks.ratingAsksOncePerSession = true;
    assert.deepEqual(errors, []);
    await context.close();
  }

  // Arrival from a shared link: the preview page redirects with the stage only, and one line appears above Start.
  {
    const context = await newContext(390);
    const page = await context.newPage();
    await page.goto(TEST_ORIGIN + '/s/turbulence.html');
    await page.waitForURL(TEST_ORIGIN + '/?ref=share&stage=turbulence');
    const line = page.locator('.share-arrival');
    assert.equal(await line.innerText(), 'A friend shared their Turbulence check. Run yours in 90 seconds.');
    assert.equal(await line.evaluate(n => n.nextElementSibling?.matches('[data-start]')), true, 'the line sits directly above Start');
    assert.deepEqual((await events(page)).filter(e => e.name === 'share_arrival').map(e => e.params), [{ stage_key: 'turbulence' }]);
    await page.locator('.flow-start').screenshot({ path: `${out}/${engine}-390-share-arrival.png`, scale: 'css' });
    await page.goto(TEST_ORIGIN + '/?ref=share&stage=%3Cimg%3E');
    await page.locator('[data-start]').waitFor();
    assert.equal(await line.count(), 0, 'an unknown stage shows nothing');
    assert.equal((await events(page)).some(e => e.name === 'share_arrival'), false);
    checks.shareArrival = true;
    await context.close();
  }

  // C3. Proof lines with a sample config that meets every threshold. Sample data, not real proof.
  {
    const context = await newContext(390);
    const sample = { ratingAverage: 4.6, ratingCount: 50, checksRun: 1240, founderLine: '', testimonials: [
      { quote: 'Sample quote without permission.', firstName: 'Ana', stage: 'Turbulence' },
      { quote: 'Sample quote with permission.', firstName: 'Cara', stage: 'Turbulence', permissionDate: '2026-12-01' } ] };
    await context.route('**/src/socialProof.js*', route => route.fulfill({ contentType: 'text/javascript', body: `export const SOCIAL_PROOF = ${JSON.stringify(sample)}; export default SOCIAL_PROOF;` }));
    const page = await context.newPage();
    await page.goto(TEST_ORIGIN + '/');
    assert.equal(await page.locator('.hero-proof').innerText(), 'Rated 4.6 out of 5 by 50 people · 1,240 checks run');
    await runFlow(page);
    const quote = page.locator('#report-email-plan .report-testimonial');
    assert.equal(await quote.count(), 1, 'the first permitted testimonial sits with the email action');
    assert.match(await quote.innerText(), /Sample quote with permission\.[\s\S]*Cara, Turbulence/);
    assert.doesNotMatch(await page.locator('#flight-report').innerText(), /without permission/);
    await page.locator('#report-email-plan').screenshot({ path: `${out}/${engine}-390-sample-config-testimonial.png`, scale: 'css' });
    checks.proofLinesWithSampleConfig = true;
    await context.close();
  }

  // Network log: no entered financial value in any request URL or body (in page data: images excluded; they never leave).
  const outbound = network.filter(r => !r.url.startsWith('data:') && !r.url.startsWith('blob:'));
  for (const r of outbound) for (const a of amounts) {
    const url = new URL(r.url);
    assert.ok(!(url.search + url.hash).includes(a) && !r.body.includes(a), `request carries an entered amount ${a}: ${r.method} ${r.url}`);
  }
  const hosts = [...new Set(outbound.map(r => new URL(r.url).host))];
  await writeFile(`${out}/${engine}-network-log.json`, JSON.stringify({ note: 'Every request made during the runs above. Only ffm.test (this checkout) was answered; other hosts were blocked.', hosts, amountsSearched: amounts, requests: outbound }, null, 2) + '\n');
  checks.networkLog = { requests: outbound.length, hosts, enteredAmountsFound: 0 };
  const evidence = { engine, browser: browser.version(), checks };
  await writeFile(`${out}/${engine}-share-and-proof.json`, JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify({ engine, browser: evidence.browser, axe: checks.axe, networkLog: checks.networkLog }, null, 2));
} finally {
  await browser.close();
}
