// Stage 4a: render one sample step page (Step 4) for founder review.
// Usage: node curriculum/build/render-sample.mjs
// Output: curriculum/samples/step-04-sample.png (2x) and step-04-sample.pdf
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { STEPS } from "./workbook-data.mjs";
import { stepPage, documentHTML } from "./template.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = new URL("./", import.meta.url);
const repo = new URL("../../", import.meta.url);
const outDir = new URL("../samples/", import.meta.url);
const fontDir = new URL("fonts", here).href;
// Official logo, used as is (no recolor, crop, stretch or effects).
const logoSrc = new URL("assets/logos/ffm-jet-mark-cropped.png", repo).href;

const STEP = 4;
const PAGE_NO = 7; // cover, overview, steps 1 to 3, Pre-Flight gate, then Step 4

const html = documentHTML([stepPage(STEP, STEPS[STEP], { pageNo: PAGE_NO, logoSrc })], fontDir);
await mkdir(outDir, { recursive: true });
const htmlFile = new URL("step-04-sample.html", here);
await writeFile(htmlFile, html);

// Use the preinstalled browser when the repo pins a different Playwright version.
const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
await page.goto(htmlFile.href);
await page.evaluate(() => document.fonts.ready);
const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.weight + f.style));
if (fonts.length < 4) throw new Error(`Poppins did not load: ${fonts}`);
const overflow = await page.evaluate(() => {
  const p = document.querySelector(".page");
  return p.scrollHeight > p.clientHeight + 1;
});
if (overflow) throw new Error("Content overflows the letter page");
await page.screenshot({ path: fileURLToPath(new URL("step-04-sample.png", outDir)), fullPage: false });
await page.pdf({ path: fileURLToPath(new URL("step-04-sample.pdf", outDir)), width: "8.5in", height: "11in", printBackground: true });
await browser.close();
console.log("Rendered", fileURLToPath(outDir), "fonts:", fonts.join(","));
