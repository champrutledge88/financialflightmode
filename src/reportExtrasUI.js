// Flight Report extras: Share My Stage, the usefulness rating, and a permitted testimonial.
// Privacy: the card and link carry the stage only (plus the score unless hidden). Analytics carry
// stage_key, method and rating 1 to 5. The rating itself is never stored; only a "rated" flag for this session.
import { buildShareCardModel, drawShareCard, shareCardAltText, sharePageUrl, SHARE_FORMATS } from './shareCard.js?v=share-1';
import { SOCIAL_PROOF } from './socialProof.js?v=share-1';
import { testimonialParts } from './proofLines.js?v=share-1';
import { trackEvent } from './analytics.js?v=refinements-2';

export const RATED_FLAG = 'ffm_report_rated';
const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SHARE_METHODS = ['native', 'download', 'copy'];

export function hasRatedThisSession() {
  try { return sessionStorage.getItem(RATED_FLAG) === '1'; } catch { return false; }
}

export function testimonialHTML(config = SOCIAL_PROOF) {
  const t = testimonialParts(config);
  return t ? `<figure class="report-testimonial"><blockquote>“${escape(t.quote)}”</blockquote><figcaption>${escape(t.cite)}</figcaption></figure>` : '';
}

export const shareSectionHTML = () => `<article class="report-card report-share" id="report-share"><p class="eyebrow">Share</p><h3>Share your stage, not your numbers</h3>
  <p>Your card shows your stage and instrument ratings. It never shows your income, balances or any dollar amount.</p>
  <button type="button" class="primary-button" data-share-open aria-expanded="false" aria-controls="share-panel">Share My Stage</button>
  <div class="share-panel" id="share-panel" hidden>
    <fieldset class="share-format"><legend>Image size</legend>${Object.entries(SHARE_FORMATS).map(([key, f], i) => `<label><input type="radio" name="shareFormat" value="${key}" ${i ? '' : 'checked'} /> ${f.label} ${f.width} by ${f.height}</label>`).join('')}</fieldset>
    <label class="share-hide-score"><input type="checkbox" data-share-hide-score /> Hide my score</label>
    <img class="share-preview" data-share-preview alt="" width="1080" height="1350" />
    <div class="report-actions share-actions"><button type="button" data-share-native hidden>Share</button><button type="button" data-share-download>Download image</button><button type="button" data-share-copy>Copy link</button></div>
    <p class="share-status" data-share-status role="status" aria-live="polite"></p>
  </div></article>`;

export const ratingSectionHTML = () => hasRatedThisSession() ? '' : `<section class="report-card report-rating" aria-labelledby="report-rating-title"><h3 id="report-rating-title">How useful was this Flight Report?</h3>
  <div class="rating-stars" role="group" aria-labelledby="report-rating-title">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-rating="${n}" aria-label="${n} out of 5"><span aria-hidden="true">★</span></button>`).join('')}</div>
  <p class="rating-thanks" data-rating-thanks role="status" aria-live="polite" tabindex="-1"></p></section>`;

const toBlob = canvas => new Promise((resolve, reject) => canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Image could not be created'))), 'image/png'));

function wireShare(node, report) {
  const section = node.querySelector('#report-share');
  if (!section) return;
  const open = section.querySelector('[data-share-open]');
  const panel = section.querySelector('#share-panel');
  const preview = section.querySelector('[data-share-preview]');
  const status = section.querySelector('[data-share-status]');
  const hideScore = section.querySelector('[data-share-hide-score]');
  const native = section.querySelector('[data-share-native]');
  const canvas = document.createElement('canvas');
  const stageKey = report.stage.key;
  const url = sharePageUrl(stageKey);
  let model;
  const format = () => section.querySelector('input[name="shareFormat"]:checked')?.value || 'feed';
  const complete = method => { if (SHARE_METHODS.includes(method)) trackEvent('share_complete', { method }); };
  const render = () => {
    model = buildShareCardModel(report, { hideScore: hideScore.checked });
    drawShareCard(canvas, model, format());
    preview.src = canvas.toDataURL('image/png');
    preview.width = canvas.width; preview.height = canvas.height;
    preview.alt = shareCardAltText(model);
  };
  native.hidden = typeof navigator.share !== 'function';
  open.onclick = () => {
    const opening = panel.hidden;
    panel.hidden = !opening; open.setAttribute('aria-expanded', String(opening));
    if (opening) { render(); trackEvent('share_open', { stage_key: stageKey }); }
  };
  section.addEventListener('change', event => { if (event.target.matches('input')) render(); });
  native.onclick = async () => {
    const title = 'My Financial Flight Check';
    const text = `My Flight Check stage: ${model.stageName}. Run yours in 90 seconds.`;
    try {
      const file = new File([await toBlob(canvas)], `ffm-flight-check-${stageKey}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title, text, url });
      else await navigator.share({ title, text, url });
      complete('native'); status.textContent = 'Shared.';
    } catch (error) {
      if (error?.name !== 'AbortError') status.textContent = 'Sharing did not open here. Use Download image or Copy link.';
    }
  };
  section.querySelector('[data-share-download]').onclick = async () => {
    const href = URL.createObjectURL(await toBlob(canvas));
    const link = document.createElement('a'); link.href = href; link.download = `ffm-flight-check-${stageKey}-${format()}.png`; link.click();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
    complete('download'); status.textContent = 'Your image is ready in Downloads.';
  };
  section.querySelector('[data-share-copy]').onclick = async () => {
    try { await navigator.clipboard.writeText(url); complete('copy'); status.textContent = 'Link copied. It shows your stage only.'; }
    catch { status.textContent = `Copy this link: ${url}`; }
  };
}

function wireRating(node) {
  const section = node.querySelector('.report-rating');
  if (!section) return;
  const stars = [...section.querySelectorAll('[data-rating]')];
  const light = n => stars.forEach((s, i) => s.classList.toggle('lit', i < n));
  stars.forEach((star, i) => {
    star.addEventListener('pointerenter', () => light(i + 1));
    star.addEventListener('focus', () => light(i + 1));
    star.onclick = () => {
      const rating = Math.min(5, Math.max(1, Number.parseInt(star.dataset.rating, 10) || 1));
      trackEvent('report_rating', { rating });
      try { sessionStorage.setItem(RATED_FLAG, '1'); } catch { /* Private mode: the stars may ask again next time. */ }
      section.querySelector('.rating-stars').remove();
      const thanks = section.querySelector('[data-rating-thanks]');
      thanks.textContent = 'Thanks. That helps us make it better.';
      thanks.focus();
    };
  });
  const group = section.querySelector('.rating-stars');
  group.addEventListener('pointerleave', () => light(0));
  group.addEventListener('focusout', event => { if (!group.contains(event.relatedTarget)) light(0); });
}

export function wireReportExtras(node, report) {
  wireShare(node, report);
  wireRating(node);
}
