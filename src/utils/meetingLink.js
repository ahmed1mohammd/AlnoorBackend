/**
 * Validates that a meeting link uses HTTPS and belongs strictly to meet.google.com or zoom.us.
 * @param {string} urlString
 * @param {'google_meet' | 'zoom'} [expectedPlatform]
 * @returns {{ valid: boolean, platform?: 'google_meet' | 'zoom', message?: string }}
 */
function validateMeetingLink(urlString, expectedPlatform) {
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    return { valid: false, message: 'Invalid meeting URL' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, message: 'Meeting link must use HTTPS' };
  }

  const host = parsed.hostname.toLowerCase();
  const isGoogleMeet = host === 'meet.google.com';
  const isZoom = host === 'zoom.us' || host.endsWith('.zoom.us');

  if (!isGoogleMeet && !isZoom) {
    return { valid: false, message: 'Only meet.google.com and zoom.us links are allowed' };
  }

  const detectedPlatform = isGoogleMeet ? 'google_meet' : 'zoom';

  if (expectedPlatform && expectedPlatform !== detectedPlatform) {
    return {
      valid: false,
      message: `Meeting link does not match selected platform (${expectedPlatform})`,
    };
  }

  return { valid: true, platform: detectedPlatform };
}

module.exports = { validateMeetingLink };
