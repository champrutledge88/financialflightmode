import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateFlightScore } from './flightScoreCalculator.js';
import { buildFlightReport } from './flightReport.js';
import { buildShareCardModel, shareCardText, shareCardAltText, drawShareCard, sharePageUrl, shareLandingUrl, STAGE_KEYS, STAGE_NAMES, SHARE_FORMATS } from './shareCard.js';

const answers = { income: 6000, needs: 3400, wants: 1200, savings: 500, extraDebtPayment: 250, totalDebtBalance: 18120, minimumDebtPayment: 500, emergencyFundSaved: 4000, emergencyFundGoal: 8000, investmentsCurrentValue: 2500 };
const report = buildFlightReport(calculateFlightScore(answers), { flightDate: '2026-11-30', immediatePressure: 'Stable' });
// Every way an entered amount could show up as text.
const amountStrings = [...new Set(Object.values(answers).flatMap(n => [String(n), n.toLocaleString('en-US'), n.toFixed(2)]))].filter(s => s.length >= 3);
const MONEY_OR_PERCENT = /\$|%|\bUSD\b|dollar/i;

// A canvas stand in that records every piece of text drawn.
function recordingCanvas() {
  const drawn = [];
  const ctx = new Proxy({ fillText: (text) => drawn.push(String(text)) }, { get: (target, key) => target[key] ?? (() => {}), set: () => true });
  return { drawn, canvas: { width: 0, height: 0, getContext: () => ctx } };
}

test('the share card text carries the stage, ratings, date and score, and never a money figure', () => {
  const model = buildShareCardModel(report);
  const text = shareCardText(model).join('\n');
  assert.match(text, new RegExp(STAGE_NAMES[report.stage.key].toUpperCase()));
  assert.match(text, /Stop drifting\. Start flying\./);
  assert.match(text, /financialflightmode\.com/);
  assert.match(text, /Flight date Nov 30, 2026/);
  assert.equal(model.instruments.length, 5);
  for (const i of model.instruments) assert.match(text, new RegExp(`${i.label}\\n${i.rating}/5`));
  assert.match(text, new RegExp(`\\n${report.score}\\nout of 100`));
  assert.doesNotMatch(text, MONEY_OR_PERCENT);
  for (const amount of amountStrings) assert.ok(!text.includes(amount), `card text must not include ${amount}`);
  assert.doesNotMatch(shareCardAltText(model), MONEY_OR_PERCENT);
});

test('rendering the card on a canvas draws only audited text, in both sizes, with and without the score', () => {
  for (const format of Object.keys(SHARE_FORMATS)) for (const hideScore of [false, true]) {
    const model = buildShareCardModel(report, { hideScore });
    const { drawn, canvas } = recordingCanvas();
    drawShareCard(canvas, model, format);
    assert.equal(canvas.width, SHARE_FORMATS[format].width); assert.equal(canvas.height, SHARE_FORMATS[format].height);
    assert.deepEqual(drawn, shareCardText(model));
    const all = drawn.join('\n');
    assert.doesNotMatch(all, MONEY_OR_PERCENT, `${format} hideScore=${hideScore}`);
    for (const amount of amountStrings) assert.ok(!all.includes(amount), `${format}: ${amount}`);
    assert.equal(drawn.includes(String(report.score)), !hideScore, 'Hide my score removes the score');
    assert.equal(drawn.includes('out of 100'), !hideScore);
  }
});

test('the model is built from an allowlist, so money fields on the report cannot leak in', () => {
  const model = buildShareCardModel({ ...report, income: 6000, inputs: [{ label: 'Income', amount: 6000 }], stage: { ...report.stage, name: '$6,000 stage' } });
  assert.deepEqual(Object.keys(model).sort(), ['flightDate', 'instruments', 'score', 'stageKey', 'stageName']);
  assert.equal(model.stageName, STAGE_NAMES[report.stage.key], 'stage name comes from the approved list, not the report');
  for (const i of model.instruments) assert.deepEqual(Object.keys(i).sort(), ['label', 'rating']);
});

test('share links carry the stage key and nothing else', () => {
  for (const key of STAGE_KEYS) {
    assert.equal(shareLandingUrl(key), `https://financialflightmode.com/?ref=share&stage=${key}`);
    assert.equal(sharePageUrl(key), `https://financialflightmode.com/s/${key}.html`);
  }
  assert.equal(shareLandingUrl('<script>'), 'https://financialflightmode.com/?ref=share&stage=preflight');
  assert.deepEqual(STAGE_NAMES, { preflight: 'Pre Flight', turbulence: 'Turbulence', cruise: 'Cruise Control', flight: 'Flight Mode' });
});
