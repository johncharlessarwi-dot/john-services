const MAX_NAME = 120;
const MAX_NOTES = 1000;
const MAX_ITEMS = 20;

function validateOrderDraftUnsafe(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    return { ok: false, errors: ['Order must be an object'] };
  }
  // Read own data properties only: inherited values and accessors are not order input.
  const ownValue = key => {
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
  };
  const errors = [];
  const rawName = ownValue('customerName');
  const rawPhone = ownValue('phone');
  const rawNotes = ownValue('notes');
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  const phone = typeof rawPhone === 'string' ? rawPhone.trim() : '';
  const notes = typeof rawNotes === 'string' ? rawNotes.trim() : '';
  const services = ownValue('services');
  if (/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/iu.test(name)) errors.push('Customer name contains direction overrides');
  if (/[\x00-\x1f\x7f]/.test(name)) errors.push('Customer name contains control characters');
  if (name.length < 2 || name.length > MAX_NAME) errors.push('Customer name must be 2–120 characters');
  if (/[\x00-\x1f\x7f]/.test(phone)) errors.push('Phone contains control characters');
  if (!/^\+?[0-9]{9,15}$/.test(phone)) errors.push('Phone must have 9–15 digits and optional leading +');
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(notes)) errors.push('Notes contain control characters');
  if (/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/iu.test(notes)) errors.push('Notes contain direction overrides');
  if (notes.length > MAX_NOTES) errors.push('Notes exceed 1000 characters');
  const safeServices = [];
  let validServices = Array.isArray(services) && services.length >= 1 && services.length <= MAX_ITEMS;
  if (validServices) {
    // Inspect array slots as data descriptors; never invoke caller-defined getters or iterators.
    for (let index = 0; index < services.length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(services, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, 'value') ||
          typeof descriptor.value !== 'string' ||
          !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(descriptor.value)) {
        validServices = false;
        break;
      }
      safeServices.push(descriptor.value);
    }
  }
  if (!validServices) {
    errors.push('Services must contain 1–20 valid service identifiers');
  } else if (new Set(safeServices.map(service => service.toLowerCase())).size !== safeServices.length) {
    errors.push('Duplicate service identifiers');
  }
  return errors.length ? { ok: false, errors } :
    { ok: true, value: Object.freeze({ customerName: name, phone, notes, services: Object.freeze(safeServices.map(service => service.toLowerCase())) }) };
}

export function validateOrderDraft(input) {
  try {
    return validateOrderDraftUnsafe(input);
  } catch {
    // Proxy traps and reflective inspection can throw for untrusted callers.
    // Treat an uninspectable draft as invalid rather than leaking an exception.
    return { ok: false, errors: ['Order could not be safely inspected'] };
  }
}
