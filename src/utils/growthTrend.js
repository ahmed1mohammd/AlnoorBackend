/**
 * Computes growth trend from chronologically ordered lesson star ratings.
 * Example: [5, 3, 2] -> "down", [2, 3, 5] -> "up", [4, 4] -> "stable".
 * @param {number[]} starsList - Array of star ratings (1-5) ordered oldest to newest
 * @returns {'up' | 'down' | 'stable' | 'insufficient_data'}
 */
function calculateGrowthTrend(starsList) {
  if (!Array.isArray(starsList) || starsList.length < 2) {
    return 'insufficient_data';
  }

  // Compare recent window (last up to 3 lessons) or consecutive steps
  const recent = starsList.slice(-3);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const diff = last - first;

  if (diff > 0) return 'up';
  if (diff < 0) return 'down';
  return 'stable';
}

module.exports = { calculateGrowthTrend };
