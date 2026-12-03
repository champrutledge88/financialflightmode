import test from 'node:test';
import assert from 'node:assert/strict';
import { SOCIAL_PROOF } from './socialProof.js';
import { heroProofLine, ratingLine, checksLine, permittedTestimonials, testimonialParts, RATING_MINIMUM } from './proofLines.js';

test('every proof value is off by default and nothing renders', () => {
  assert.deepEqual(SOCIAL_PROOF, { ratingAverage: null, ratingCount: 0, checksRun: null, testimonials: [], founderLine: '' });
  assert.equal(heroProofLine(SOCIAL_PROOF), '');
  assert.equal(testimonialParts(SOCIAL_PROOF), null);
});

test('the rating line appears only at 50 or more ratings', () => {
  assert.equal(RATING_MINIMUM, 50);
  assert.equal(ratingLine({ ratingAverage: 4.6, ratingCount: 49 }), '');
  assert.equal(ratingLine({ ratingAverage: 4.6, ratingCount: 50 }), 'Rated 4.6 out of 5 by 50 people');
  assert.equal(ratingLine({ ratingAverage: 4.62, ratingCount: 1204 }), 'Rated 4.6 out of 5 by 1,204 people');
  assert.equal(ratingLine({ ratingAverage: null, ratingCount: 500 }), '');
  assert.equal(ratingLine({ ratingAverage: 6, ratingCount: 500 }), '', 'an impossible average never shows');
});

test('checks run appears only when set', () => {
  assert.equal(checksLine({ checksRun: null }), '');
  assert.equal(checksLine({ checksRun: 0 }), '');
  assert.equal(checksLine({ checksRun: 1240 }), '1,240 checks run');
});

test('the hero shows one line built only from the parts that are true', () => {
  assert.equal(heroProofLine({ ...SOCIAL_PROOF, checksRun: 300 }), '300 checks run');
  assert.equal(heroProofLine({ ...SOCIAL_PROOF, ratingAverage: 4.5, ratingCount: 80, checksRun: 300 }), 'Rated 4.5 out of 5 by 80 people · 300 checks run');
  assert.equal(heroProofLine({ ...SOCIAL_PROOF, founderLine: '  ' }), '');
  assert.equal(heroProofLine({ ...SOCIAL_PROOF, founderLine: 'Words Mark wrote.' }), 'Words Mark wrote.');
});

test('testimonials render only with a permission date', () => {
  const config = { testimonials: [
    { quote: 'No permission yet.', firstName: 'Ana', stage: 'Turbulence' },
    { quote: 'Bad date.', firstName: 'Ben', stage: 'Turbulence', permissionDate: 'soon' },
    { quote: 'I finally know my next move.', firstName: 'Cara', stage: 'Turbulence', permissionDate: '2026-12-01' },
  ] };
  assert.deepEqual(permittedTestimonials(config).map(t => t.firstName), ['Cara']);
  assert.deepEqual(testimonialParts(config), { quote: 'I finally know my next move.', cite: 'Cara, Turbulence' });
  assert.equal(testimonialParts({ testimonials: [config.testimonials[0]] }), null);
});
