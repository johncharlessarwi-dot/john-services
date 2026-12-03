import { randomBytes } from 'node:crypto';
export function createOrderReference(date = new Date(), random = randomBytes) {
  if (!(date instanceof Date) && typeof date !== 'string' && typeof date !== 'number') throw new TypeError('Invalid order date input');
  const d = date instanceof Date
    ? new Date(Date.prototype.getTime.call(date))
    : new Date(date);
  if (!Number.isFinite(Date.prototype.getTime.call(d))) throw new TypeError('Invalid order date');
  if (typeof random !== 'function') throw new TypeError('Invalid random source');
  const bytes = random(6);
  if (!Buffer.isBuffer(bytes) || bytes.length !== 6) throw new TypeError('Random source must return six bytes');
  const day = d.toISOString().slice(0, 10).replaceAll('-', '');
  const randomHex = Buffer.prototype.toString.call(bytes, 'hex').toUpperCase();
  return `JOS-${day}-${randomHex}`;
}
