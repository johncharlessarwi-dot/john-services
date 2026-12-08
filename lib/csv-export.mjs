function escapeCsv(value) {
  const text = String(value ?? '');
  if (text.length > 10_000) throw new RangeError('CSV field too long');
  const safe = /^[\s\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]*[=+@\-]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}
function exportOrderSummaryCsvUnsafe(orders) {
  if (!Array.isArray(orders) || orders.length > 10_000) throw new RangeError('Expected up to 10000 orders');
  const header = ['reference', 'customerName', 'status', 'totalTzs'];
  const rows = ['\uFEFF' + header.map(escapeCsv).join(',') + '\r\n'];
  let bytes = Buffer.byteLength(rows[0], 'utf8');
  for (let index = 0; index < orders.length; index += 1) {
    const orderDescriptor = Object.getOwnPropertyDescriptor(orders, String(index));
    const order = orderDescriptor && Object.hasOwn(orderDescriptor, 'value') ? orderDescriptor.value : undefined;
    if (!order || typeof order !== 'object' || Array.isArray(order) || (Object.getPrototypeOf(order) !== Object.prototype && Object.getPrototypeOf(order) !== null)) throw new TypeError('Invalid order');
    // Treat exported records as untrusted data: never execute caller-supplied getters.
    const ownDataValue = key => {
      const descriptor = Object.getOwnPropertyDescriptor(order, key);
      return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
    };
    const reference = ownDataValue('reference');
    const customerName = ownDataValue('customerName');
    const status = ownDataValue('status');
    const totalTzs = ownDataValue('totalTzs');
    if (typeof reference !== 'string' || typeof customerName !== 'string' || typeof status !== 'string') throw new TypeError('Missing order fields');
    if (!Number.isSafeInteger(totalTzs) || totalTzs < 0 || totalTzs > 100_000_000) throw new RangeError('Invalid total');
    const values = { reference, customerName, status, totalTzs };
    const row = header.map(key => escapeCsv(values[key])).join(',') + '\r\n';
    bytes += Buffer.byteLength(row, 'utf8');
    if (bytes > 5 * 1024 * 1024) throw new RangeError('CSV export exceeds size budget');
    rows.push(row);
  }
  return rows.join('');
}


export function exportOrderSummaryCsv(orders) {
  try {
    return exportOrderSummaryCsvUnsafe(orders);
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) throw error;
    throw new TypeError('Invalid order export input');
  }
}
