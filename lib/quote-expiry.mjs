const MAX_VALIDITY_MINUTES = 30 * 24 * 60;

function parseTimestamp(value, label) {
  if (typeof value === 'boolean' || (typeof value === 'object' && !(value instanceof Date))) {
    throw new TypeError(`Invalid ${label} timestamp type`);
  }
  if (typeof value === 'string' && !/(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    throw new TypeError(`${label} timestamp must include an explicit timezone`);
  }
  const timestamp = value instanceof Date
    ? Date.prototype.getTime.call(value)
    : new Date(value).getTime();
  if (!Number.isFinite(timestamp)) throw new TypeError(`Invalid ${label} timestamp`);
  return timestamp;
}

export function createQuoteValidity(issuedAt, minutes = 60) {
  const issued = parseTimestamp(issuedAt, 'issue');
  if (!Number.isSafeInteger(minutes) || minutes < 1 || minutes > MAX_VALIDITY_MINUTES) throw new RangeError('Invalid quote validity');
  const expires = new Date(issued + minutes * 60_000);
  if (!Number.isFinite(expires.getTime())) throw new RangeError('Quote expiry is outside the supported date range');
  return Object.freeze({ issuedAt: new Date(issued).toISOString(), expiresAt: expires.toISOString() });
}

export function isQuoteExpired(expiresAt, now = Date.now()) {
  const expiry = parseTimestamp(expiresAt, 'expiry');
  const current = parseTimestamp(now, 'current');
  return current >= expiry;
}
