import { randomBytes } from 'node:crypto';
export function createOrderReference(date = new Date(), random = randomBytes) {
  if (!(date instanceof Date) && typeof date !== 'string' && typeof date !== 'number') throw new TypeError('Invalid order date input');
  if (typeof date === 'string' && !/^\\d{4}-\\d{2}-\\d{2}(?:T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z)?$/.test(date)) {
    throw new TypeError('Order date strings must use an ISO UTC format');
  }
  const d = date instanceof Date
    ? new Date(Date.prototype.getTime.call(date))
    : new Date(date);
  const timestamp = Date.prototype.getTime.call(d);
  if (!Number.isFinite(timestamp)) throw new TypeError('Invalid order date');
  if (typeof date === 'string') {
    const normalized = date.length === 10
      ? d.toISOString().slice(0, 10)
      : d.toISOString().replace(/\\.000Z$/, 'Z');
    if (normalized !== date) throw new TypeError('Invalid order date');
  }
  if (typeof random !== 'function') throw new TypeError('Invalid random source');
  const bytes = random(6);
  if (!Buffer.isBuffer(bytes) || bytes.length !== 6) throw new TypeError('Random source must return six bytes');
  const day = d.toISOString().slice(0, 10).replaceAll('-', '');
  const randomHex = Buffer.prototype.toString.call(bytes, 'hex').toUpperCase();
  return `JOS-${day}-${randomHex}`;
}
