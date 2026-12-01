// Scorecard proof pass: real device profiles, accessibility scans and print output.
// Synthetic answers only. Every host except the local checkout is blocked, so nothing is sent anywhere.
//
//   SCORECARD_EVIDENCE_DIR  where screenshots, PDFs and JSON go (default test-results/device-proof)
//   FFM_REQUIRE_WEBKIT=1    fail if WebKit cannot launch (set in CI). Without it a missing WebKit is recorded as skipped.
//   CHROMIUM_EXECUTABLE_PATH optional Chromium binary
import { chromium, webkit, devices } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { serveCheckout, STEP_FILLERS, TEST_ORIGIN } from './scorecard-test-helpers.mjs';

const out = process.env.SCORECARD_EVIDENCE_DIR || 'test-results/device-proof';
await mkdir(out, { recursive: true });
const requireWebkit = process.env.FFM_REQUIRE_WEBKIT === '1';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const evidence = { profiles: [], axe: [], print: [], skipped: [] };

async function launch(engine) {
  if (engine === 'chromium') return chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  try { return await webkit.launch(); }
  catch (error) {
    if (requireWebkit) throw error;
    evidence.skipped.push({ engine: 'webkit', reason: error.message.split('\n')[0] });
    console.warn('WebKit could not launch here; recorded as skipped. Set FFM_REQUIRE_WEBKIT=1 to fail instead.');
    return null;
  }
}

const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const focusedId = page => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);

async function axeScan(page, label) {
  const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const issues = result.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }));
  evidence.axe.push({ label, issues });
  const blocking = issues.filter(v => v.impact === 'serious' || v.impact === 'critical');
  assert.deepEqual(blocking, [], `${label}: serious or critical accessibility issues`);
}

// Holds the reveal on its final frame (the 4000 ms finish timer never fires) so it can be scanned and photographed.
const holdRevealEnd = page => page.evaluate(() => {
  const original = window.setTimeout;
  window.__ffmRestoreTimeout = () => { window.setTimeout = original; };
  window.setTimeout = (fn, delay, ...args) => (delay === 4000 ? 0 : original(fn, delay, ...args));
});

async function runProfile(browser, engine, deviceName, { scanA11y = false, width = null } = {}) {
  const tag = `${engine}-${deviceName.replace(/\s+/g, '-').toLowerCase()}${width ? '-' + width : ''}`;
  const descriptor = deviceName === 'Viewport' ? { viewport: { width, height: width < 600 ? 844 : 900 } } : { ...devices[deviceName] };
  if (engine === 'chromium' && descriptor.defaultBrowserType === 'webkit') delete descriptor.defaultBrowserType;
  const context = await browser.newContext({ ...descriptor, acceptDownloads: true, reducedMotion: 'no-preference' });
  await serveCheckout(context);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const shot = (name, opts = {}) => page.screenshot({ path: `${out}/${tag}-${name}.png`, scale: 'css', ...opts });
  const record = { engine, device: deviceName, viewport: descriptor.viewport, checks: {} };

  await page.goto(TEST_ORIGIN + '/');
  await page.locator('[data-start]').waitFor();
  if (scanA11y) await axeScan(page, `${tag} start screen`);
  await page.locator('[data-start]').click();
  for (let step = 1; step <= 9; step++) {
    await page.locator(`#step-heading-${step}`).waitFor({ state: 'visible' });
    assert.equal(await focusedId(page), `step-heading-${step}`, `${tag}: focus lands on step ${step} heading`);
    await STEP_FILLERS[step - 1](page);
    if (step === 1 || step === 9) { await page.locator(`#step-heading-${step}`).scrollIntoViewIfNeeded(); await shot(`step-${step}`); }
    if (scanA11y) await axeScan(page, `${tag} step ${step}`);
    assert.ok(await noOverflow(page), `${tag}: no sideways scroll on step ${step}`);
    if (step === 9) {
      await holdRevealEnd(page);
      // Record everything the reveal's live region says.
      await page.evaluate(() => { window.__announced = []; new MutationObserver(() => { const t = document.querySelector('.reveal-status')?.textContent; if (t && window.__announced.at(-1) !== t) window.__announced.push(t); }).observe(document.body, { childList: true, subtree: true, characterData: true }); });
    }
    await page.locator('[data-next]').click();
  }
  record.checks.focusOnEachStepHeading = true;

  // Reveal: a modal dialog whose status line is announced politely; the animated gauge is hidden from screen readers.
  const overlay = page.locator('.reveal-overlay');
  await overlay.waitFor();
  assert.equal(await overlay.getAttribute('role'), 'dialog');
  assert.equal(await page.locator('.reveal-status').getAttribute('aria-live'), 'polite');
  assert.equal(await page.locator('.reveal-gauge').getAttribute('aria-hidden'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement?.className), 'reveal-skip', `${tag}: focus moves into the reveal`);
  await page.waitForTimeout(1900);
  await shot('mid-reveal');
  await page.locator('.reveal-overlay.reveal-finishing').waitFor();
  const announced = await page.locator('.reveal-status').textContent();
  assert.match(announced, /Your next move is ready/);
  const spoken = await page.evaluate(() => window.__announced);
  assert.deepEqual(spoken.slice(-2), ['Your score is 75 out of 100. Stage: Cruise Control.', 'Your next move is ready'], `${tag}: reveal announcements`);
  record.checks.revealAnnouncements = spoken;
  if (scanA11y) await axeScan(page, `${tag} reveal end state`);
  await page.evaluate(() => window.__ffmRestoreTimeout());
  await page.keyboard.press('Escape');
  await overlay.waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Your Flight Report', `${tag}: focus lands on the report heading`);
  record.checks.focusOnReportHeading = true;

  // Final Flight Report.
  assert.ok(await noOverflow(page), `${tag}: no sideways scroll on the Flight Report`);
  await page.locator('#flight-report').screenshot({ path: `${out}/${tag}-flight-report.png`, scale: 'css' });
  if (scanA11y) await axeScan(page, `${tag} Flight Report`);
  await page.locator('[data-view-report]').click();
  assert.ok(await noOverflow(page), `${tag}: no sideways scroll with the full report open`);
  if (scanA11y) await axeScan(page, `${tag} Flight Report full details`);

  // Download, then open the saved file on the same device.
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-save-report]').click()]);
  const saved = `${out}/${tag}-report.html`;
  await download.saveAs(saved);
  const html = await readFile(saved, 'utf8');
  assert.doesNotMatch(html, /<script|<form|<iframe/i);
  const view = await context.newPage();
  await view.goto('file://' + path.resolve(saved));
  assert.ok(await noOverflow(view), `${tag}: downloaded report fits the screen`);
  await view.screenshot({ path: `${out}/${tag}-download.png`, scale: 'css' });
  await view.emulateMedia({ media: 'print' });
  assert.ok(await noOverflow(view), `${tag}: print view fits the screen`);
  await view.screenshot({ path: `${out}/${tag}-print-view.png`, scale: 'css', fullPage: true });
  record.checks.download = true; record.checks.printView = true;
  assert.deepEqual(errors, [], `${tag}: no page errors`);
  record.browser = browser.version();
  evidence.profiles.push(record);
  await context.close();
  return saved;
}

// Print: Chromium makes real PDFs. Playwright cannot print WebKit to PDF, so WebKit is checked in print media at
// paper width (Letter 816 px, A4 794 px) for clipping, and the physical print is on Mark's device checklist.
async function printChecks(browser, engine, savedReport) {
  const page = await browser.newPage();
  await page.goto('file://' + path.resolve(savedReport));
  for (const [format, widthPx] of [['Letter', 816], ['A4', 794]]) {
    await page.setViewportSize({ width: widthPx, height: 1100 });
    await page.emulateMedia({ media: 'print' });
    const clipped = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(n => { const r = n.getBoundingClientRect(); return r.width && r.right > document.documentElement.clientWidth + 1; }).slice(0, 5).map(n => n.tagName + '.' + n.className));
    assert.deepEqual(clipped, [], `${engine} ${format}: nothing extends past the paper width`);
    const row = { engine, format, clipped: 0 };
    if (engine === 'chromium') {
      const file = `${out}/flight-report-${engine}-${format}.pdf`;
      await page.pdf({ path: file, format, printBackground: true });
      const pages = Number(execFileSync('pdfinfo', [file], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1]);
      const lastPage = execFileSync('pdftotext', ['-f', String(pages), '-l', String(pages), file, '-'], { encoding: 'utf8' }).trim();
      assert.ok(lastPage.length > 40, `${engine} ${format}: last page is not blank`);
      try { execFileSync('pdftoppm', ['-png', '-r', '40', file, `${out}/flight-report-${engine}-${format}-page`]); } catch { /* preview images are optional */ }
      Object.assign(row, { pages, lastPageCharacters: lastPage.length, file: path.basename(file) });
    } else {
      await page.screenshot({ path: `${out}/flight-report-${engine}-${format}-print.png`, scale: 'css', fullPage: true });
      Object.assign(row, { pdf: 'not available in Playwright WebKit; see device-check.md' });
    }
    evidence.print.push(row);
  }
  await page.close();
}

const chrome = await launch('chromium');
const safari = await launch('webkit');
try {
  const chromeReport = await runProfile(chrome, 'chromium', 'Pixel 7');
  await runProfile(chrome, 'chromium', 'Viewport', { scanA11y: true, width: 390 });
  await runProfile(chrome, 'chromium', 'Viewport', { scanA11y: true, width: 1280 });
  await printChecks(chrome, 'chromium', chromeReport);
  if (safari) {
    const safariReport = await runProfile(safari, 'webkit', 'iPhone 13', { scanA11y: true });
    await runProfile(safari, 'webkit', 'iPhone SE');
    await runProfile(safari, 'webkit', 'Viewport', { scanA11y: true, width: 1280 });
    await printChecks(safari, 'webkit', safariReport);
  }
  evidence.axeSummary = { scans: evidence.axe.length, seriousOrCritical: 0, minorOrModerate: evidence.axe.flatMap(s => s.issues).length };
  await writeFile(`${out}/device-proof.json`, JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify({ profiles: evidence.profiles.map(p => `${p.engine} ${p.device} ${p.browser}`), print: evidence.print, axe: evidence.axeSummary, skipped: evidence.skipped }, null, 2));
} finally {
  await chrome.close();
  await safari?.close();
}
