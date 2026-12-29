// Standalone, script-free dated report with expandable budget breakdown.
import { budgetView } from './reportBudget.js?v=budget-1';
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Jet mark traced from assets/logos/ffm-jet-mark-cropped.png. Inline SVG keeps the file self contained under img-src 'none'.
const JET_MARK = '<svg class="mark" viewBox="0 0 278 97" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M209.8 0 218.2 0 219 1 225 1 229.8 2.5 229.8 3.5 227.2 5 221.2 7 216.8 7.2 203.2 9.8 200 6.8 199.2 4.2 200.2 3.2 206 1 209 1ZM255 0 257 1 265.8 1.5 265.8 2.8 260.8 6.8 248.2 14 246.8 14 241.2 17 239.8 17 224.2 24 216.8 26 213.2 28 211.8 28 208.2 30 201.2 32.2 197 41.2 194.2 43 182.8 46.8 181.5 46.8 181.2 45.2 185.2 42.5 190.8 37 193.2 33.2 194.8 32.8 200.2 27 202.8 25.5 202.5 24 200.2 24.2 193.5 31.2 189.5 33.8 148.8 74.8 134 80 132 79 136 65.8 138.8 64.8 140.5 63 142.8 62.8 147.5 60.2 147.8 59.2 143.2 60.2 140.5 62 127.2 66.5 125.8 66.5 126 64.8 133.8 61.8 140.8 56 146.8 54.8 160 48.8 161.5 48.8 163 47.8 162.8 47.2 158 48.8 146.2 52.2 143.2 54 140.2 54.2 140 50.8 141.5 48.2 144.8 47.8 149.8 45 161.8 41 164.8 40.8 178 34.8 179.5 34.8 180.2 33.5 179 33.5 140.2 46.2 138 49.8 138 52.2 136.2 56 110 65 100 65 96.2 63.8 93 59.2 93 53 93.8 52 97.8 50 102.8 48.8 107.8 46 112.8 44.8 127.8 38 129.2 38 132.8 36 134.2 36 137.8 34 139.2 34 142.8 32 144.2 32 147.8 30 149.2 30 154.8 27 156.2 27 195 5.5 197 6.2 199.2 9.8 202.2 11.8 203.8 11.8 204.5 11 209 11 210.8 10 215 10 216.8 9 221 9 227.8 6.8 236 2 239.2 2 241 1 254 1ZM89 17 90.8 17.2 92.2 18.8 95.8 20.2 100.2 23.8 103.8 25.2 122.2 37.2 121.8 38.8 119.2 40 101.2 46.8 93.2 50 90.5 49.8 71.2 25.8 71.2 24.5 73.8 23 75.2 23ZM147 24 151 24 151.8 24.5 151.5 25.8 148.8 26 140.2 30 133.5 32 130.8 32.5 129.2 31.8 130.2 30.2 133 30 135.8 28 137.2 28 140.8 26ZM100.5 27.2 99 28.8 98.8 33.2 97.8 33.2 95.8 30.2 94 30 92.5 31 93 34.2 95 38.8 96.8 38.8 96.5 37 96.2 36 97 35.8 99.2 37.8 100.5 37.8 101.2 33.8 103.2 34.2 103.5 36.2 105.2 35.8 102.8 28.2 101.8 27.2ZM89.2 32 85.5 33.2 85 36.2 87 39.8 87.2 41.8 88 42.5 89.5 42 89.2 38.5 90.8 37.8 91.2 36.5 88 35.8 88.2 34.5 90.2 33.2ZM71.2 56.2 72.8 56.8 72.2 58 70.5 58.8 67.8 61.8 63.2 64 61.8 64 33.2 76 25.8 78 22.8 79.8 12.5 83 11.2 82.5 11.2 81.5 16.2 78.8 19.8 78.8 24.8 75 26.2 75 29.2 73.2 31.8 73.2 36.8 70 38.2 70 48.8 65 58.2 62 63.8 59 68.2 58ZM87.2 60.2 88.8 60.5 90.8 65.2 90.8 66.8 89.8 67.8 55 79 46.5 81 43.8 81.5 43.5 79.8 44.2 78.8Z"/></svg>';
const dollars = number => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(number);
const shortLabels = {
  'Monthly take home income':'Take home income / month',
  'Monthly needs including minimum debt payments':'Needs / month (includes minimum debt payments)',
  'Monthly wants':'Wants / month',
  'Monthly cash savings contributions':'Cash savings contributions / month',
  'Monthly extra debt payments':'Extra debt payments / month',
  'Current debt balance excluding mortgage':'Debt balance (excluding mortgage)',
  'Current emergency cash saved':'Emergency cash saved',
  'Emergency cash goal':'Personal emergency goal',
  'Current long term investments':'Long term investments',
  'Required monthly debt payments outside mortgage (already included in needs)':'Required debt payments / month (included in needs)',
};
const snapshotColors = {needs:'#d97b34', wants:'#7562cc', savings:'#168a70', extraDebt:'#3379bf', unassigned:'#e95c03', gap:'#bc3f30'};
function budgetSnapshot(report) {
  const income = report.inputs.find(row => row.label === 'Monthly take home income')?.amount;
  if (!Number.isFinite(income) || income <= 0) return '';
  const { rows, total, planned, gap, available } = budgetView(report, income);
  const basis = gap ? 'of planned outflow' : 'of net pay';
  const notes = {needs:'Essentials include required minimum debt payments only once.',wants:'Flexible expenses you entered.',savings:'New monthly cash savings, not your existing balance.',extraDebt:'Extra payments above the minimum. Required payments are already in Needs.',unassigned:'Review any missing bills before assigning this amount.',gap:'This is the amount planned above monthly take-home pay, not an additional expense.'};
  return `<section class="report-page budget-page" aria-label="Your monthly budget">
<header><p class="brand">YOUR MONTHLY BUDGET</p><h2 class="page-title">Where does your ${dollars(income)} go?</h2><p class="meta">Monthly USD · ${escape(report.flightDate)}</p></header>
<div class="budget-summary"><div><small>Net pay</small><strong>${dollars(income)}</strong></div><div><small>Planned outflow</small><strong>${dollars(planned)}</strong></div><div class="${gap?'budget-gap':''}"><small>${gap?'Over budget':'Left to assign'}</small><strong>${dollars(gap || available)}</strong></div></div>
<p>${gap?'Your plan exceeds take-home pay. Chart shares are based on planned outflow, not pay.':available?'Review your remaining dollars before assigning them.':'Every dollar has a job.'}</p>
<div class="budget-strip" aria-label="Budget allocation by category" role="img">${rows.filter(r=>r.fraction>0).map(r=>`<span title="${escape(r.label)}: ${dollars(r.amount)}" style="flex:${r.fraction};background:${snapshotColors[r.key]}"></span>`).join('')}</div>
<p class="note budget-basis">Allocation shares ${basis}. Choose a category below to expand item details. This downloaded report is a dated snapshot, not a live editor.</p>
<div class="budget-rows">${rows.map(r=>`<details class="budget-row" style="--swatch:${snapshotColors[r.key]}"><summary><span class="budget-label"><i aria-hidden="true"></i>${escape(r.label)}</span><span class="budget-amount">${dollars(r.amount)} <small>${escape(r.percent)} ${r.key==='gap'?'above net pay':''}</small></span></summary><div class="budget-detail"><p>${escape(notes[r.key])}</p>${r.items.length?`<dl>${r.items.map(item=>`<div><dt>${escape(item.label)}</dt><dd>${dollars(item.amount)}</dd></div>`).join('')}</dl>`:''}</div></details>`).join('')}</div>
<p class="note">No bank connection. No information is sent from this file. Keep the report in a private location.</p>
</section>`;
}
export function buildSnapshotHTML(report) {
  const rows = entries => entries.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; form-action 'none'; base-uri 'none'">
<title>Financial Flight Mode · ${escape(report.flightDate)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eee;color:#151515;font:15px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.sheet{max-width:850px;margin:24px auto;background:#fff}.report-page{padding:32px 40px}.report-page+.report-page{border-top:2px solid #ddd}
header{border-top:6px solid #e95c03;padding-top:12px}h1,h2,h3{line-height:1.15}h1,.page-title{font-size:32px;letter-spacing:-.8px;margin:7px 0}h2{font-size:19px;margin:19px 0 9px}h3{font-size:19px;margin:9px 0}p{margin:8px 0}.brand{font-size:12px;font-weight:800;letter-spacing:2px;display:flex;align-items:center;gap:12px}.mark{width:86px;height:30px;flex-shrink:0;fill:#e95c03;-webkit-print-color-adjust:exact;print-color-adjust:exact}.meta,.note{color:#555;font-size:12px}
.score{background:#111;color:#fff;padding:18px;border-radius:10px;display:flex;align-items:center;gap:20px;margin-top:16px}.score>strong{font-size:58px;color:#ff8b43;white-space:nowrap;flex-shrink:0}.score h2{margin:0}.score p{font-size:13px}
.priority{border-left:5px solid #e95c03;padding:10px 16px;margin:18px 0;background:#fff5ed}.priority h2{margin-top:0}.priority p{font-size:13px}
dl{margin:0}dl div{display:flex;justify-content:space-between;align-items:baseline;gap:14px;border-bottom:1px solid #ddd;padding:7px 0}dt{min-width:0;max-width:70%;overflow-wrap:anywhere}dd{margin:0;font-weight:700;text-align:right;max-width:45%;overflow-wrap:anywhere}
.follow{padding:10px 0}.follow p{font-size:13px}.lines{margin-top:22px}.lines p{font-size:14px;margin:17px 0 0;padding-bottom:28px;border-bottom:1px solid #aaa}
footer{font-size:11px;color:#555;border-top:1px solid #bbb;margin-top:22px;padding-top:10px}.page-number{font-size:11px;color:#666;text-align:right;margin-top:14px}
.budget-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:18px 0}.budget-summary>div{background:#f5f1ec;border:1px solid #ded7ce;border-radius:7px;padding:12px;min-width:0}.budget-summary small{display:block;font-size:12px;color:#555}.budget-summary strong{display:block;font-size:clamp(16px,3vw,24px);line-height:1.3;overflow-wrap:anywhere}.budget-summary .budget-gap strong{color:#a4281c}.budget-strip{display:flex;overflow:hidden;width:100%;height:24px;border-radius:5px;border:1px solid #d5cec7;print-color-adjust:exact;-webkit-print-color-adjust:exact}.budget-strip span{min-width:0}.budget-basis{margin:10px 0 18px}.budget-row{border:1px solid #ddd;border-radius:7px;margin:7px 0;break-inside:avoid}.budget-row summary{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px;cursor:pointer;list-style:none;min-height:44px}.budget-row summary::-webkit-details-marker{display:none}.budget-row summary:focus-visible{outline:3px solid #e95c03;outline-offset:2px}.budget-row summary:after{content:'+';color:#964204;font-weight:800}.budget-row[open] summary:after{content:'−'}.budget-label{display:flex;gap:8px;align-items:center;font-weight:700;flex:1;min-width:0}.budget-label i{width:11px;height:11px;border-radius:3px;background:var(--swatch);print-color-adjust:exact;-webkit-print-color-adjust:exact;flex-shrink:0}.budget-amount{text-align:right;font-weight:700;overflow-wrap:anywhere}.budget-amount small{display:block;font-size:11px;color:#555;font-weight:400}.budget-detail{margin:0 12px 12px;padding-top:6px;border-top:1px solid #ddd;font-size:13px;color:#353535}.budget-detail p{margin:7px 0}.budget-detail dl{font-size:13px}@media(max-width:400px){.budget-summary{grid-template-columns:1fr}.budget-summary>div{display:flex;align-items:center;justify-content:space-between;gap:8px}.budget-row summary{gap:8px;padding:10px}}
@media print{.budget-summary>div{padding:8px}.budget-summary strong{font-size:15pt}.budget-row summary{min-height:0;padding:8px}.budget-row summary:after{display:none}.budget-strip{height:18px}.budget-basis{margin:8px 0 10px}}
.print-hint{font-size:12px;color:#555}
@media(max-width:600px){.sheet{margin:0}.report-page{padding:24px 20px}h1{font-size:28px}.score{gap:12px}.score>strong{font-size:45px}dl{font-size:13px}dd{max-width:42%}}
@page{size:auto;margin:12mm}
@media print{
 body{background:white;font-size:10pt;line-height:1.3}.sheet{margin:0;max-width:none}.report-page{padding:0;break-after:page}.report-page:last-child{break-after:auto}.report-page+.report-page{border:0;padding-top:2mm}
 header{padding-top:8px}h1,.page-title{font-size:26px}h2{font-size:15px;margin:14px 0 7px}h3{font-size:16px}.score{padding:12px;margin-top:12px;background:white;color:black;border:1px solid #111}.score>strong{font-size:46px;color:#e95c03}.score p{font-size:10pt}.priority{margin:14px 0;padding:8px 12px;background:#fff5ed}.priority p,.follow p{font-size:10pt}dl{font-size:10pt}dl div{padding:5px 0}.follow{padding:6px 0}.lines{margin-top:20px}.lines p{font-size:11pt;padding-bottom:33px;margin-top:18px}.meta,.note{font-size:9pt}footer{font-size:8pt;margin-top:20px}.print-hint{display:none}.page-number{font-size:8pt;margin-top:12px}
 header,.score,.priority,.follow,dl div,.lines{break-inside:avoid}h2,h3{break-after:avoid}
}
</style></head><body><main class="sheet">
<section class="report-page" aria-label="Page 1: Your briefing">
<header><p class="brand">${JET_MARK}FINANCIAL FLIGHT MODE</p><h1>Your Flight Report</h1><p class="meta">${escape(report.flightDate)} · Next check ${escape(report.nextCheckDate)} · US dollars</p></header>
<p class="print-hint">Keep this file privately. Open the monthly budget categories or print and save as PDF.</p>
<section class="score"><strong>${report.score}<small style="font-size:16px"> / 100</small></strong><div><h2>${escape(report.stage.name)}</h2><p>${escape(report.summary)}</p>${report.stageNote ? `<p>${escape(report.stageNote)}</p>` : ''}<p class="note">Educational estimate.${report.debtAssessmentLimited ? ' Debt assessment limited.' : ''}</p></div></section>
<section class="priority"><h2>Your next 7 days</h2><h3>${escape(report.oneMove.text)}</h3><p><strong>Why this comes first:</strong> ${escape(report.reason)}</p>${report.oneMove.followLine ? `<p>${escape(report.oneMove.followLine)}</p>` : ''}<p><strong>Starter Kit:</strong> ${escape(report.oneMove.starterSection)}</p></section>
<h2>Your instrument readouts</h2><dl>${rows(report.readouts.map(r=>[r.label,r.text]))}</dl>
<div class="follow"><p><strong>Your 30 day mission:</strong> ${escape(report.plan.thirtyDayMission)}</p>${report.plan.thisPayday !== report.oneMove.text ? `<p><strong>This payday:</strong> ${escape(report.plan.thisPayday)}</p>` : ''}${report.plan.flagContextNote ? `<p class="note">${escape(report.plan.flagContextNote)}</p>` : ''}</div>
<p class="page-number">YOUR BRIEFING</p>
</section>
${budgetSnapshot(report)}
<section class="report-page" aria-label="Your snapshot and reflection">
<header><p class="brand">YOUR CHECKPOINT</p><h2 class="page-title">Review. Reflect. Adjust.</h2><p class="meta">${escape(report.flightDate)} · Return on ${escape(report.nextCheckDate)}</p></header>
<h2>Your input snapshot</h2><p class="note">Monthly amounts are flows; other amounts are balances. Required debt payments are already included in needs.</p>
<dl>${rows(report.inputs.map(r=>[shortLabels[r.label]||r.label,dollars(r.amount)]))}</dl>
<p class="note">Monthly category details appear in the budget section. Account balances remain summarized here.</p>
<section class="lines"><h2>Reflect on ${escape(report.nextCheckDate)}</h2><p>What action did I take?</p><p>What changed in my cash, savings or debt?</p><p>What will I adjust before the next payday?</p></section>
<footer>Education only. A planning signal, not personal financial advice. FFM does not store your answers. Keep this saved copy private. Scoring ${escape(report.scoringVersion)}. Compare future checkpoints using the same definitions.</footer>
<p class="page-number">YOUR CHECKPOINT</p>
</section></main></body></html>`;
}
export function snapshotFilename(report) {
  return `FFM-Flight-Report-${report.flightDate.replace(/[^a-z0-9]+/gi,'-')}.html`;
}
