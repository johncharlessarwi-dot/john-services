import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrderReference } from '../lib/order-reference.mjs';
test('generates stable format with injected entropy for tests', () => {
  assert.equal(createOrderReference('2026-11-04T10:00:00Z', () => Buffer.from('aabbccddeeff', 'hex')), 'JOS-20261104-AABBCCDDEEFF');
});
test('uses random references by default', () => {
  const first = createOrderReference('2026-11-04');
  const second = createOrderReference('2026-11-04');
  assert.match(first, /^JOS-20261104-[0-9A-F]{12}$/);
  assert.notEqual(first, second);
});
test('rejects invalid date or random source', () => {
  assert.throws(() => createOrderReference('bad'));
  assert.throws(() => createOrderReference('2026-11-04', () => Buffer.alloc(2)));
});
test('reject array date input', () => { assert.throws(() => createOrderReference([]),TypeError); });

test('does not execute custom Date coercion hooks', () => {
  let accessed = false;
  const date = new Date('2026-11-04T10:00:00Z');
  Object.defineProperty(date, Symbol.toPrimitive, {
    get() {
      accessed = true;
      throw new Error('untrusted Date coercion executed');
    }
  });
  const reference = createOrderReference(date, () => Buffer.from('aabbccddeeff', 'hex'));
  assert.equal(reference, 'JOS-20261104-AABBCCDDEEFF');
  assert.equal(accessed, false);
});

test('does not invoke a caller-overridden Buffer formatter', () => {
  let called = false;
  const bytes = Buffer.from('aabbccddeeff', 'hex');
  bytes.toString = () => {
    called = true;
    throw new Error('untrusted Buffer formatter executed');
  };
  const reference = createOrderReference('2026-11-04', () => bytes);
  assert.equal(reference, 'JOS-20261104-AABBCCDDEEFF');
  assert.equal(called, false);
});

test('rejects impossible calendar dates and locale-dependent date strings', () => {
  for (const value of ['2026-02-30', '11/04/2026', '2026-11-04T10:00:00+03:00']) {
    assert.throws(() => createOrderReference(value), TypeError);
  }
});

test('accepts valid UTC ISO timestamps with or without milliseconds', () => {
  const random = () => Buffer.from('aabbccddeeff', 'hex');
  assert.equal(createOrderReference('2026-11-04T10:00:00Z', random), 'JOS-20261104-AABBCCDDEEFF');
  assert.equal(createOrderReference('2026-11-04T10:00:00.123Z', random), 'JOS-20261104-AABBCCDDEEFF');
});
