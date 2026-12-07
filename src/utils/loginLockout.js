const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

// In-memory store keyed by identifier (e.g., `phone:<phone>` or `ip:<ip>`)
const attempts = new Map();

function getRecord(key) {
  const rec = attempts.get(key);
  if (!rec) return null;
  if (rec.lockedUntil && Date.now() > rec.lockedUntil) {
    attempts.delete(key);
    return null;
  }
  return rec;
}

function isLocked(key) {
  const rec = getRecord(key);
  return Boolean(rec && rec.lockedUntil && Date.now() < rec.lockedUntil);
}

function recordFailure(key) {
  const rec = getRecord(key) || { count: 0, lockedUntil: null };
  rec.count += 1;
  if (rec.count >= MAX_FAILED_ATTEMPTS) {
    rec.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
  }
  attempts.set(key, rec);
}

function clearFailures(key) {
  attempts.delete(key);
}

module.exports = {
  isLocked,
  recordFailure,
  clearFailures,
};
