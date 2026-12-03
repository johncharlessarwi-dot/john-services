const BUSINESS_WHATSAPP = '255698170989';

function ownDataValue(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor) return undefined;
  if (!Object.hasOwn(descriptor, 'value')) throw new TypeError('Order fields must be data properties');
  return descriptor.value;
}

function createWhatsAppOrderLinkUnsafe(order, { businessNumber = BUSINESS_WHATSAPP } = {}) {
  if (typeof businessNumber !== 'string' || !/^\d{9,15}$/.test(businessNumber)) throw new TypeError('Invalid WhatsApp destination');
  if (/^0+$/.test(businessNumber)) throw new TypeError('Invalid WhatsApp destination');
  if (!order || typeof order !== 'object' || Array.isArray(order)) {
    throw new TypeError('Order requires customerName and serviceName');
  }
  const prototype = Object.getPrototypeOf(order);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('Order must be a plain record');
  }

  const rawCustomerName = ownDataValue(order, 'customerName');
  const rawServiceName = ownDataValue(order, 'serviceName');
  const rawReference = ownDataValue(order, 'reference');
  if (typeof rawCustomerName !== 'string' || typeof rawServiceName !== 'string') {
    throw new TypeError('Order requires customerName and serviceName');
  }

  const customerName = rawCustomerName.trim();
  const serviceName = rawServiceName.trim();
  if (/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(customerName)) throw new RangeError('Customer name contains direction overrides');
  if (/[\r\n\x00-\x1f\x7f]/.test(customerName)) throw new RangeError('Customer name must be one line');
  if (!customerName || customerName.length > 120 || !serviceName || serviceName.length > 160) {
    throw new RangeError('Invalid order message fields');
  }
  if (/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(serviceName)) throw new RangeError('Service name contains direction overrides');
  if (/[\r\n\x00-\x1f\x7f]/.test(serviceName)) throw new RangeError('Service name must be one line');
  const reference = typeof rawReference === 'string' ? rawReference.trim() : '';
  if (reference && !/^[a-z0-9-]{1,40}$/i.test(reference)) throw new RangeError('Invalid reference');
  const lines = [
    'Habari JOHN ONLINE SERVICES AND APPLICATIONS,',
    'Mteja: ' + customerName,
    'Huduma: ' + serviceName,
    ...(reference ? ['Kumbukumbu: ' + reference] : []),
    'Naomba maelezo zaidi kuhusu huduma hii.'
  ];
  return 'https://wa.me/' + businessNumber + '?text=' + encodeURIComponent(lines.join('\n'));
}

export function createWhatsAppOrderLink(order, options = {}) {
  try {
    return createWhatsAppOrderLinkUnsafe(order, options);
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) throw error;
    throw new TypeError('Invalid order input');
  }
}
