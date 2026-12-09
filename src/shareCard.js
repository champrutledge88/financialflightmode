// Share My Stage card. Built in the browser on a canvas; nothing is uploaded.
// The card carries the stage, five instrument ratings out of 5, the flight date and, unless hidden, the score.
// It never carries income, balances, savings rate, debt ratio or any other money figure: every word drawn
// comes from shareCardText(), and the model is built only from the fields listed in buildShareCardModel().

export const SHARE_SITE = 'financialflightmode.com';
export const SHARE_TAGLINE = 'Stop drifting. Start flying.';
export const STAGE_KEYS = ['preflight', 'turbulence', 'cruise', 'flight'];
export const STAGE_NAMES = { preflight: 'Pre-Flight', turbulence: 'Turbulence', cruise: 'Cruise Control', flight: 'Flight Mode' };
export const SHARE_FORMATS = { feed: { width: 1080, height: 1350, label: 'Feed' }, story: { width: 1080, height: 1920, label: 'Story' } };

export const isStageKey = key => STAGE_KEYS.includes(key);
// Copy link and Share use the preview page, which carries the stage image and sends visitors to the scorecard.
export const sharePageUrl = stageKey => `https://${SHARE_SITE}/s/${isStageKey(stageKey) ? stageKey : 'preflight'}.html`;
// Where the preview page lands: the stage only, nothing else.
export const shareLandingUrl = stageKey => `https://${SHARE_SITE}/?ref=share&stage=${isStageKey(stageKey) ? stageKey : 'preflight'}`;

export function buildShareCardModel(report, { hideScore = false } = {}) {
  const stageKey = isStageKey(report.stage?.key) ? report.stage.key : 'preflight';
  const score = Number.isInteger(report.score) && report.score >= 0 && report.score <= 100 ? report.score : null;
  return {
    stageKey,
    stageName: STAGE_NAMES[stageKey],
    score: hideScore ? null : score,
    instruments: (report.instruments || []).slice(0, 5).map(i => ({ label: String(i.label), rating: Math.min(5, Math.max(1, Math.round(Number(i.rating) || 1))) })),
    flightDate: String(report.flightDate || ''),
  };
}

// Every piece of text the canvas draws, in order.
export function shareCardText(model) {
  return [
    'FINANCIAL FLIGHT MODE',
    'MY FLIGHT CHECK',
    model.stageName.toUpperCase(),
    ...(model.score === null ? [] : [String(model.score), 'out of 100']),
    ...model.instruments.flatMap(i => [i.label, `${i.rating}/5`]),
    `Flight date ${model.flightDate}`,
    SHARE_TAGLINE,
    SHARE_SITE,
  ];
}

export const shareCardAltText = model => `Financial Flight Mode share card. Stage: ${model.stageName}.${model.score === null ? '' : ` Score ${model.score} out of 100.`} ${model.instruments.map(i => `${i.label} ${i.rating} out of 5`).join(', ')}. Flight date ${model.flightDate}.`;

const BLACK = '#050505', ORANGE = '#E95C03', WHITE = '#FFFFFF', DIM = '#3A3A3A', MUTED = '#BDBDBD';
const HEAD = 'Impact, Oswald, "Arial Narrow", sans-serif';
const BODY = 'Inter,Arial,Helvetica,sans-serif'; // no spaces: a font list, not copy

// Draws the card. All text goes through shareCardText() so tests can audit it.
export function drawShareCard(canvas, model, format = 'feed') {
  const { width, height } = SHARE_FORMATS[format] || SHARE_FORMATS.feed;
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  const text = shareCardText(model);
  let t = 0;
  const next = () => text[t++];
  const story = format === 'story';
  const pad = 96;

  ctx.fillStyle = BLACK; ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 0, width, 16);
  ctx.textBaseline = 'alphabetic';

  // Fixed positions per format, top to bottom, so nothing can overlap.
  const L = story
    ? { eyebrow: 220, title: 330, stage: 500, stageSize: 150, ringY: 740, ringR: 150, rows: 1010, rowGap: 130, date: 1680, tagline: 1770, site: 1840 }
    : { eyebrow: 150, title: 236, stage: 360, stageSize: 128, ringY: 545, ringR: 118, rows: 740, rowGap: 92, date: 1196, tagline: 1268, site: 1316 };
  ctx.textAlign = 'left';
  ctx.fillStyle = ORANGE; ctx.font = `700 34px ${BODY}`; ctx.fillText(next(), pad, L.eyebrow);
  ctx.fillStyle = WHITE; ctx.font = `700 40px ${BODY}`; ctx.fillText(next(), pad, L.title);
  ctx.fillStyle = ORANGE; ctx.font = `italic 400 ${L.stageSize}px ${HEAD}`; ctx.fillText(next(), pad, L.stage, width - pad * 2);

  if (model.score !== null) {
    const r = L.ringR, cx = width / 2, cy = L.ringY;
    ctx.lineWidth = 22; ctx.strokeStyle = DIM; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = ORANGE; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * model.score / 100); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = WHITE; ctx.font = `700 ${Math.round(r * 0.78)}px ${BODY}`; ctx.fillText(next(), cx, cy + r * 0.18);
    ctx.font = `400 28px ${BODY}`; ctx.fillStyle = MUTED; ctx.fillText(next(), cx, cy + r * 0.56);
    ctx.textAlign = 'left';
  }

  const segW = 58, segH = 16, segGap = 10;
  // Without the score ring, center the ratings between the stage name and the footer.
  const blockHeight = (model.instruments.length - 1) * L.rowGap + 36;
  const rowsStart = model.score !== null ? L.rows : Math.round(L.stage + 60 + (L.date - 80 - L.stage - 60 - blockHeight) / 2);
  model.instruments.forEach((i, n) => {
    const y = rowsStart + n * L.rowGap;
    ctx.fillStyle = WHITE; ctx.font = `700 38px ${BODY}`; ctx.fillText(next(), pad, y);
    ctx.textAlign = 'right'; ctx.fillStyle = MUTED; ctx.font = `600 34px ${BODY}`; ctx.fillText(next(), width - pad, y); ctx.textAlign = 'left';
    for (let s = 0; s < 5; s++) { ctx.fillStyle = s < i.rating ? ORANGE : DIM; ctx.fillRect(pad + s * (segW + segGap), y + 20, segW, segH); }
  });

  ctx.fillStyle = MUTED; ctx.font = `400 32px ${BODY}`; ctx.fillText(next(), pad, L.date);
  ctx.fillStyle = WHITE; ctx.font = `italic 400 60px ${HEAD}`; ctx.fillText(next(), pad, L.tagline, width - pad * 2);
  ctx.fillStyle = ORANGE; ctx.font = `700 34px ${BODY}`; ctx.fillText(next(), pad, L.site);
  return canvas;
}
