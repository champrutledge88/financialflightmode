// Stage 4b: build the full Flight Path Workbook PDF (letter size, 19 pages).
// Usage: node curriculum/build/render-workbook.mjs [previewDir]
// Output: curriculum/flight-path-workbook.pdf
// With previewDir, also writes one PNG per page there for checking.
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { STAGES, STEPS } from "./workbook-data.mjs";
import { coverPage, overviewPage, stepPage, gatePage, backPage, documentHTML } from "./template.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = new URL("./", import.meta.url);
const repo = new URL("../../", import.meta.url);
const fontDir = new URL("fonts", here).href;
// Official logos, used as is (no recolor, crop, stretch or effects).
const logoSrc = new URL("assets/logos/ffm-jet-mark-cropped.png", repo).href;
const coverLogoSrc = new URL("assets/logos/ffm-full-logo.png", repo).href;

// Page order: cover, overview, then each stage's three steps followed by its gate, then back page.
const pages = [coverPage({ coverLogoSrc })];
let pageNo = 1;
pages.push(overviewPage({ pageNo: ++pageNo, logoSrc }));
STAGES.forEach((stage, i) => {
  for (const n of stage.steps) pages.push(stepPage(n, STEPS[n], { pageNo: ++pageNo, logoSrc }));
  pages.push(gatePage(i, { pageNo: ++pageNo, logoSrc }));
});
pages.push(backPage({ coverLogoSrc }));
if (pages.length !== 19) throw new Error(`Expected 19 pages, built ${pages.length}`);

const htmlFile = new URL("flight-path-workbook.html", here);
await writeFile(htmlFile, documentHTML(pages, fontDir));

// Use the preinstalled browser when the repo pins a different Playwright version.
const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
await page.goto(htmlFile.href);
await page.evaluate(() => document.fonts.ready);
const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").length);
if (fonts < 6) throw new Error(`Poppins did not fully load (${fonts} of 6 faces)`);
const problems = await page.evaluate(() => [...document.querySelectorAll(".page")].flatMap((p, i) => {
  const out = [];
  if (p.scrollHeight > p.clientHeight + 1) out.push(`page ${i + 1} overflows`);
  for (const img of p.querySelectorAll("img")) if (!img.complete || !img.naturalWidth) out.push(`page ${i + 1} logo missing`);
  return out;
}));
if (problems.length && !process.env.PREVIEW_ANYWAY) throw new Error(problems.join("; "));
if (problems.length) console.warn("WARN", problems.join("; "));

const pdfPath = fileURLToPath(new URL("../flight-path-workbook.pdf", here));
await page.pdf({ path: pdfPath, width: "8.5in", height: "11in", printBackground: true, preferCSSPageSize: true });

const previewDir = process.argv[2];
if (previewDir) {
  await mkdir(previewDir, { recursive: true });
  const els = await page.$$(".page");
  for (const [i, el] of els.entries()) await el.screenshot({ path: `${previewDir}/page-${String(i + 1).padStart(2, "0")}.png` });
}
await browser.close();
console.log("Built", pdfPath, `${pages.length} pages`);
