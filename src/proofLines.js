// Turns the SOCIAL_PROOF config into display text, and returns nothing for anything not yet true.
export const RATING_MINIMUM = 50;
const STAGES = ['Pre-Flight', 'Turbulence', 'Cruise Control', 'Flight Mode'];
const count = n => Math.round(n).toLocaleString('en-US');

export function ratingLine(config) {
  const avg = Number(config?.ratingAverage), n = Number(config?.ratingCount);
  if (!Number.isFinite(avg) || avg < 1 || avg > 5 || !Number.isFinite(n) || n < RATING_MINIMUM) return '';
  return `Rated ${avg.toFixed(1)} out of 5 by ${count(n)} people`;
}

export function checksLine(config) {
  const n = Number(config?.checksRun);
  return config?.checksRun != null && Number.isFinite(n) && n > 0 ? `${count(n)} checks run` : '';
}

// The one proof line under the hero: whichever parts are true, joined. Empty string means render nothing.
export function heroProofLine(config) {
  return [ratingLine(config), checksLine(config), String(config?.founderLine || '').trim()].filter(Boolean).join(' · ');
}

export function permittedTestimonials(config) {
  return (Array.isArray(config?.testimonials) ? config.testimonials : []).filter(t =>
    t && /^\d{4}-\d{2}-\d{2}$/.test(String(t.permissionDate || '')) && String(t.quote || '').trim() && String(t.firstName || '').trim());
}

export function testimonialParts(config) {
  const t = permittedTestimonials(config)[0];
  if (!t) return null;
  return { quote: String(t.quote).trim(), cite: [String(t.firstName).trim(), STAGES.includes(t.stage) ? t.stage : ''].filter(Boolean).join(', ') };
}
