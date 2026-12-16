/**
 * DAT Academic Average concordance: old 1–30 scale to the 200–600 scale used for tests taken on or after March 1, 2025.
 * Source: ADA "Understanding the New DAT Score Reporting Scale", Table 1 (as reproduced by UMKC School of Dentistry).
 */
const AA_OLD_TO_NEW: Record<number, number> = {
  14: 310, 15: 330, 16: 350, 17: 370, 18: 390, 19: 410, 20: 420, 21: 440,
  22: 460, 23: 470, 24: 490, 25: 510, 26: 520, 27: 540, 28: 560, 29: 580, 30: 600,
};

/** Convert an old-scale AA (may be fractional, e.g. 20.4) to the new scale by linear interpolation. */
export function aaOldToNew(old: number): number {
  const lo = Math.floor(old);
  const hi = Math.ceil(old);
  const a = AA_OLD_TO_NEW[Math.max(14, Math.min(30, lo))];
  const b = AA_OLD_TO_NEW[Math.max(14, Math.min(30, hi))];
  if (old < 14) return Math.max(200, 310 - (14 - old) * 20);
  return a + (b - a) * (old - lo);
}

/** Accept either scale: values of 30 or less are treated as the old scale. */
export function toNewScale(score: number): number {
  return score <= 30 ? aaOldToNew(score) : score;
}
