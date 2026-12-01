const MAX_TZS = 100_000_000;
function validMoney(n) { return Number.isSafeInteger(n) && n >= 0 && n <= MAX_TZS; }

function ownDataValue(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
}

export function calculateServiceQuote(items, discountTzs = 0) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
    throw new RangeError('Quote requires 1–20 service items');
  }
  if (!validMoney(discountTzs)) throw new RangeError('Invalid discount in TZS');

  let subtotalTzs = 0;
  const normalized = [];
  for (let index = 0; index < items.length; index += 1) {
    const itemDescriptor = Object.getOwnPropertyDescriptor(items, String(index));
    const item = itemDescriptor && Object.hasOwn(itemDescriptor, 'value') ? itemDescriptor.value : undefined;
    if (!item || typeof item !== 'object' || Array.isArray(item) ||
        (Object.getPrototypeOf(item) !== Object.prototype && Object.getPrototypeOf(item) !== null)) {
      throw new RangeError('Invalid quote item');
    }

    // Quote inputs can cross untyped boundaries; never execute caller-supplied getters.
    const serviceId = ownDataValue(item, 'serviceId');
    const unitPriceTzs = ownDataValue(item, 'unitPriceTzs');
    const quantity = ownDataValue(item, 'quantity');
    if (typeof serviceId !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(serviceId) ||
        !validMoney(unitPriceTzs) || !Number.isSafeInteger(quantity) ||
        quantity < 1 || quantity > 100) {
      throw new RangeError('Invalid quote item');
    }

    const lineTotalTzs = unitPriceTzs * quantity;
    if (!Number.isSafeInteger(lineTotalTzs)) throw new RangeError('Quote overflow');
    subtotalTzs += lineTotalTzs;
    if (!Number.isSafeInteger(subtotalTzs) || subtotalTzs > MAX_TZS) throw new RangeError('Quote exceeds limit');
    normalized.push(Object.freeze({ serviceId: serviceId.toLowerCase(), unitPriceTzs, quantity, lineTotalTzs }));
  }

  if (new Set(normalized.map(item => item.serviceId)).size !== normalized.length) throw new RangeError('Duplicate service');
  if (discountTzs > subtotalTzs) throw new RangeError('Discount exceeds subtotal');
  return Object.freeze({ items: Object.freeze(normalized), subtotalTzs, discountTzs, totalTzs: subtotalTzs - discountTzs, currency: 'TZS' });
}
