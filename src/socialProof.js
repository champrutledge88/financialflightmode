// Proof lines shown on the site. Every value is off by default, and nothing renders until it is true.
// Mark updates these by hand. See docs/proof-pass/ratings.md for where each number comes from.
export const SOCIAL_PROOF = {
  // From the GA4 report_rating exploration. The rating line shows only when ratingCount is 50 or more.
  ratingAverage: null,
  ratingCount: 0,
  // Total Flight Checks completed, from GA4. Shows "N checks run" only when set.
  checksRun: null,
  // Only entries with a permissionDate render. Shape: { quote, firstName, stage, permissionDate: 'YYYY-MM-DD' }
  testimonials: [],
  // FOUNDER DECISION: Mark writes this sentence in his own words. Leave empty until he does.
  founderLine: '',
};
export default SOCIAL_PROOF;
