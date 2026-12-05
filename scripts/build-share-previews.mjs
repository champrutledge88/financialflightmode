// Builds the four shared link preview images (assets/share/<stage_key>.png, 1200 by 630) and the
// four preview pages (s/<stage_key>.html). A static site cannot change preview tags per visitor, so each
// stage has its own page with its own og:image, which then sends the visitor to the scorecard.
// Run: node scripts/build-share-previews.mjs   (needs Playwright Chromium; set CHROMIUM_EXECUTABLE_PATH if required)
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { STAGE_KEYS, STAGE_NAMES, shareLandingUrl, SHARE_SITE, SHARE_TAGLINE } from '../src/shareCard.js';

const STAGE_LINES = {
  preflight: 'Building the base. Every check is a place to start.',
  turbulence: 'Working through the bumps with a clear next move.',
  cruise: 'Steady systems. Now tightening the plan.',
  flight: 'In command of the money and flying with a plan.',
};

const imageHTML = key => `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1200px;height:630px;background:#050505;color:#fff;font-family:Inter,Arial,Helvetica,sans-serif}
  .bar{height:14px;background:#E95C03}
  .wrap{padding:64px 80px;box-sizing:border-box;height:616px;display:flex;flex-direction:column}
  .eyebrow{color:#E95C03;font-weight:700;font-size:28px;letter-spacing:.08em}
  .title{font-weight:700;font-size:34px;margin-top:28px}
  .stage{font-family:Impact,Oswald,"Arial Narrow",sans-serif;font-style:italic;color:#E95C03;font-size:128px;line-height:1.05;margin-top:12px;text-transform:uppercase}
  .line{font-size:30px;color:#ddd;margin-top:12px}
  .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end}
  .tag{font-family:Impact,Oswald,"Arial Narrow",sans-serif;font-style:italic;font-size:44px}
  .site{color:#E95C03;font-weight:700;font-size:30px}
</style></head><body><div class="bar"></div><div class="wrap">
  <div class="eyebrow">FINANCIAL FLIGHT MODE</div>
  <div class="title">A friend ran their Flight Check</div>
  <div class="stage">${STAGE_NAMES[key]}</div>
  <div class="line">${STAGE_LINES[key]}</div>
  <div class="foot"><div class="tag">${SHARE_TAGLINE}</div><div class="site">${SHARE_SITE}</div></div>
</div></body></html>`;

const pageHTML = key => {
  const name = STAGE_NAMES[key];
  const image = `https://${SHARE_SITE}/assets/share/${key}.png`;
  const target = new URL(shareLandingUrl(key)).pathname + new URL(shareLandingUrl(key)).search;
  const targetAttr = target.replace(/&/g, '&amp;');
  const title = `A friend is in ${name}. Run your Flight Check.`;
  const description = 'Your numbers. A clearer picture. One practical next move. A free 90 second check that keeps your answers in your browser.';
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <meta name="robots" content="noindex" />
    <meta name="description" content="${description}" />
    <link rel="canonical" href="https://${SHARE_SITE}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Financial Flight Mode" />
    <meta property="og:url" content="https://${SHARE_SITE}/s/${key}.html" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Financial Flight Mode. Stage: ${name}. Stop drifting. Start flying." />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <meta http-equiv="refresh" content="0; url=${targetAttr}" />
    <style>body{background:#050505;color:#fff;font-family:Arial,Helvetica,sans-serif;padding:32px}a{color:#E95C03}</style>
  </head>
  <body>
    <p>Taking you to the Financial Flight Mode check. <a href="${targetAttr}">Continue</a></p>
    <script>window.location.replace(${JSON.stringify(target)});</script>
  </body>
</html>
`;
};

export { pageHTML, STAGE_LINES };

if (import.meta.url === `file://${process.argv[1]}`) {
  await mkdir('assets/share', { recursive: true });
  await mkdir('s', { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const key of STAGE_KEYS) {
    await page.setContent(imageHTML(key));
    await page.screenshot({ path: `assets/share/${key}.png`, clip: { x: 0, y: 0, width: 1200, height: 630 } });
    await writeFile(`s/${key}.html`, pageHTML(key));
  }
  await browser.close();
  console.log('Built', STAGE_KEYS.map(k => `s/${k}.html + assets/share/${k}.png`).join(', '));
}
