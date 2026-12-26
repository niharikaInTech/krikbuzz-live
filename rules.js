// Pure cricket rules, kept separate so they can be unit tested
export const BUCKETS = ['0-5','6-10','11+'];
export const bucketOf = r => r <= 5 ? '0-5' : r <= 10 ? '6-10' : '11+';
export const points = (guess, runs) => {
  const gap = Math.abs(BUCKETS.indexOf(guess) - BUCKETS.indexOf(bucketOf(runs)));
  return gap === 0 ? 10 : gap === 1 ? 3 : 0;
};
export const overs = legal => `${Math.floor(legal / 6)}.${legal % 6}`;
export const rate = (runs, legal) => legal ? +(runs * 6 / legal).toFixed(2) : 0;
