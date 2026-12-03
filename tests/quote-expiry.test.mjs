import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuoteValidity, isQuoteExpired } from '../lib/quote-expiry.mjs';
test('creates deterministic expiry and checks boundary', () => {
  const q = createQuoteValidity('2026-11-04T10:00:00Z', 30);
  assert.equal(q.expiresAt, '2026-11-04T10:30:00.000Z');
  assert.equal(isQuoteExpired(q.expiresAt, '2026-11-04T10:29:59Z'), false);
  assert.equal(isQuoteExpired(q.expiresAt, '2026-11-04T10:30:00Z'), true);
});
test('rejects invalid dates and excessive validity', () => {
  assert.throws(() => createQuoteValidity('invalid'));
  assert.throws(() => createQuoteValidity('2026-11-04', 50000));
  assert.throws(() => isQuoteExpired('not-a-date'));
});
test('reject expiring outside date limits', () => { assert.throws(() => createQuoteValidity(8.64e15,60),RangeError); });

test('reject boolean issue timestamp coercion', () => { assert.throws(() => createQuoteValidity(true),TypeError); });

test('reject array issue timestamp coercion', () => { assert.throws(() => createQuoteValidity([2026,11,9]),TypeError); });

test('reject boolean expiry timestamp', () => { assert.throws(() => isQuoteExpired(false),TypeError); });

test('reject array current timestamp', () => { assert.throws(() => isQuoteExpired('2026-11-09',[2026,11,9]),TypeError); });

test('quote expiration at exact boundary is expired', () => { const q=createQuoteValidity('2026-11-09T10:00:00Z',1); assert.equal(isQuoteExpired(q.expiresAt,q.expiresAt),true); });

test('requires explicit timezone on string timestamps', () => {
  assert.throws(() => createQuoteValidity('2026-11-04T10:00:00', 30), TypeError);
  assert.throws(() => isQuoteExpired('2026-11-04'), TypeError);
});

test('normalizes explicit timezone offsets to UTC', () => {
  const q = createQuoteValidity('2026-11-04T13:00:00+03:00', 30);
  assert.equal(q.issuedAt, '2026-11-04T10:00:00.000Z');
});

test('does not invoke custom Date coercion hooks for quote timestamps', () => {
  let accessed = false;
  const date = new Date('2026-11-04T10:00:00Z');
  Object.defineProperty(date, Symbol.toPrimitive, {
    get() {
      accessed = true;
      throw new Error('untrusted Date coercion executed');
    }
  });
  const quote = createQuoteValidity(date, 30);
  assert.equal(quote.issuedAt, '2026-11-04T10:00:00.000Z');
  assert.equal(accessed, false);
});
