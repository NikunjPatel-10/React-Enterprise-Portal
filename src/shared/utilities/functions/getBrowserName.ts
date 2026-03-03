/**
 * Returns the current browser name.
 * @example getBrowserName() // "Safari"
 */
export function getBrowserName(): string {
  const userAgent = navigator.userAgent;

  if (/chrome|crios|crmo/i.test(userAgent) && !/edge|edgios|edga|opr|opera/i.test(userAgent)) {
    return 'Chrome';
  }
  if (/safari/i.test(userAgent) && !/chrome|crios|crmo|opr|opera|edg/i.test(userAgent)) {
    return 'Safari';
  }
  if (/firefox|fxios/i.test(userAgent)) {
    return 'Firefox';
  }
  if (/edg/i.test(userAgent)) {
    return 'Edge';
  }
  if (/opr|opera/i.test(userAgent)) {
    return 'Opera';
  }
  if (/msie|trident/i.test(userAgent)) {
    return 'Internet Explorer';
  }

  return 'Unknown';
}
