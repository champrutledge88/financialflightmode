export function moneyInput(page, field) {
 return ['needs','wants','investmentsCurrentValue'].includes(field) ? page.locator(`[data-field="${field}"] [data-row-amount]`).first() : page.locator('#'+field);
}
export async function fillMoney(page, field, amount) { await moneyInput(page,field).fill(String(amount)); }

// Shared by the device, accessibility, print and network proof scripts.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
export const TEST_ORIGIN = 'http://ffm.test';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.json': 'application/json' };
// Serve this checkout at ffm.test and abort every other host, so no test can send data anywhere.
// Every request is pushed to `log` (url, method, body) for privacy assertions.
export async function serveCheckout(context, log = []) {
  const root = process.cwd();
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    log.push({ url: url.href, method: request.method(), body: request.postData() || '' });
    if (url.protocol === 'file:' || url.protocol === 'data:' || url.protocol === 'blob:') return route.continue();
    if (url.hostname !== 'ffm.test') return route.abort();
    const file = path.join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(root + path.sep)) return route.abort();
    try { return await route.fulfill({ body: await readFile(file), contentType: TYPES[path.extname(file)] || 'application/octet-stream' }); }
    catch { return route.fulfill({ status: 404, body: 'Not found' }); }
  });
  return log;
}

export const SAMPLE_ANSWERS = { income: 6000, needs: 3400, wants: 1200, savings: 500, extraDebtPayment: 250, totalDebtBalance: 18120, minimumDebtPayment: 500, emergencyFundSaved: 4000, emergencyFundGoal: 8000, investmentsCurrentValue: 2500 };
// The nine steps in order. Each entry fills one step; the caller clicks Continue.
export const STEP_FILLERS = [
  p => fillMoney(p, 'income', SAMPLE_ANSWERS.income),
  p => fillMoney(p, 'needs', SAMPLE_ANSWERS.needs),
  p => fillMoney(p, 'wants', SAMPLE_ANSWERS.wants),
  p => fillMoney(p, 'savings', SAMPLE_ANSWERS.savings),
  p => fillMoney(p, 'extraDebtPayment', SAMPLE_ANSWERS.extraDebtPayment),
  async p => { await fillMoney(p, 'totalDebtBalance', SAMPLE_ANSWERS.totalDebtBalance); await fillMoney(p, 'minimumDebtPayment', SAMPLE_ANSWERS.minimumDebtPayment); },
  async p => { await fillMoney(p, 'emergencyFundSaved', SAMPLE_ANSWERS.emergencyFundSaved); await fillMoney(p, 'emergencyFundGoal', SAMPLE_ANSWERS.emergencyFundGoal); },
  p => fillMoney(p, 'investmentsCurrentValue', SAMPLE_ANSWERS.investmentsCurrentValue),
  p => p.getByRole('button', { name: 'Stable', exact: true }).click(),
];
// Every way a sample answer could appear in a request: raw, comma formatted, and with cents.
export function sampleAmountStrings() {
  const out = new Set();
  for (const n of Object.values(SAMPLE_ANSWERS)) { out.add(String(n)); out.add(n.toLocaleString('en-US')); out.add(n.toFixed(2)); }
  return [...out].filter(s => s.length >= 3);
}
