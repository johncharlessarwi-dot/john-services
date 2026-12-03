import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOrderDraft } from '../lib/order-validation.mjs';

test('accepts a valid order and trims text', () => {
  const result = validateOrderDraft({ customerName: '  John  ', phone: '+255698170989', services: ['heslb'], notes: '  Follow up  ' });
  assert.equal(result.ok, true);
  assert.equal(result.value.customerName, 'John');
  assert.equal(result.value.notes, 'Follow up');
});
test('rejects malformed and duplicate service IDs', () => {
  assert.equal(validateOrderDraft({ customerName: 'John', phone: '255698170989', services: ['x', 'x'] }).ok, false);
  assert.equal(validateOrderDraft({ customerName: 'John', phone: '255698170989', services: ['../path'] }).ok, false);
});
test('rejects malformed phone, excessive notes and arrays', () => {
  assert.equal(validateOrderDraft([]).ok, false);
  assert.equal(validateOrderDraft({ customerName: 'John', phone: 'abc', services: ['valid'] }).ok, false);
  assert.equal(validateOrderDraft({ customerName: 'John', phone: '255698170989', services: ['valid'], notes: 'x'.repeat(1001) }).ok, false);
});

test('rejects case-insensitive duplicate service IDs', () => {
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services: ['HESLB', 'heslb'] });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes('Duplicate service identifiers'));
});

test('accepts distinct mixed-case service identifiers', () => {
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services: ['HESLB', 'rita'] });
  assert.equal(result.ok, true);
});
test('reject NUL in customer name', () => { assert.equal(validateOrderDraft({customerName:'Jo\0hn',phone:'255698170989',services:['web']}).ok,false); });
test('reject newline in customer name', () => { assert.equal(validateOrderDraft({customerName:'John\nAdmin',phone:'255698170989',services:['web']}).ok,false); });
test('lowercase service IDs', () => { assert.deepEqual(validateOrderDraft({customerName:'John',phone:'255698170989',services:['HESLB']}).value.services,['heslb']); });
test('reject phone with newline', () => { assert.equal(validateOrderDraft({customerName:'John',phone:'255698\n170989',services:['web']}).ok,false); });
test('reject too many services', () => { assert.equal(validateOrderDraft({customerName:'John',phone:'255698170989',services:Array.from({length:21},(_,i)=>`svc${i}`)}).ok,false); });
test('reject overlong customer identity', () => { assert.equal(validateOrderDraft({customerName:'J'.repeat(121),phone:'255698170989',services:['web']}).ok,false); });
test('reject Date masquerading as an order', () => { assert.equal(validateOrderDraft(Object.assign(new Date(),{customerName:'John',phone:'255698170989',services:['web']})).ok,false); });

test('reject customer notes with NUL control', () => { assert.equal(validateOrderDraft({customerName:'John',phone:'255698170989',services:['web'],notes:'test\x00hidden'}).ok,false); });

test('reject bidi override in customer identity', () => { assert.equal(validateOrderDraft({customerName:'John\u202eAdmin',phone:'255698170989',services:['web']}).ok,false); });

test('reject bidi override in order notes', () => { assert.equal(validateOrderDraft({customerName:'John',phone:'255698170989',services:['web'],notes:'paid\u202eon hold'}).ok,false); });

test('reject invisible right-to-left mark in customer identity', () => { assert.equal(validateOrderDraft({customerName:'John\u200f',phone:'255698170989',services:['web']}).ok,false); });

test('reject invisible left-to-right mark in notes', () => { assert.equal(validateOrderDraft({customerName:'John',phone:'255698170989',services:['web'],notes:'done\u200e'}).ok,false); });

test('validated service identifiers are immutable', () => { const result=validateOrderDraft({customerName:'John',phone:'255698170989',services:['web']}); assert.equal(Object.isFrozen(result.value.services),true); });

test('validated customer order is immutable', () => { const result=validateOrderDraft({customerName:'John',phone:'255698170989',services:['web']}); assert.equal(Object.isFrozen(result.value),true); });


test('rejects sparse service selections instead of accepting missing identifiers', () => {
  const services = new Array(1);
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes('Services must contain 1–20 valid service identifiers'));
});

test('does not execute accessor-backed order fields', () => {
  let accessed = false;
  const input = { phone: '255698170989', services: ['web'] };
  Object.defineProperty(input, 'customerName', {
    enumerable: true,
    get() { accessed = true; throw new Error('untrusted getter executed'); }
  });
  const result = validateOrderDraft(input);
  assert.equal(accessed, false);
  assert.equal(result.ok, false);
});


test('does not execute accessor-backed service array entries', () => {
  let accessed = false;
  const services = [];
  Object.defineProperty(services, '0', {
    enumerable: true,
    get() { accessed = true; throw new Error('untrusted service getter executed'); }
  });
  services.length = 1;
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services });
  assert.equal(accessed, false);
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes('Services must contain 1–20 valid service identifiers'));
});

test('does not execute a custom service array iterator', () => {
  let iterated = false;
  const services = ['web'];
  Object.defineProperty(services, Symbol.iterator, {
    get() { iterated = true; throw new Error('untrusted iterator getter executed'); }
  });
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services });
  assert.equal(iterated, false);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.services, ['web']);
});

test('does not execute a custom map getter during service normalization', () => {
  let accessed = false;
  const services = ['HESLB'];
  Object.defineProperty(services, 'map', {
    get() { accessed = true; throw new Error('untrusted map getter executed'); }
  });
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services });
  assert.equal(accessed, false);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.services, ['heslb']);
});

test('does not call an attacker-supplied map function during service normalization', () => {
  let called = false;
  const services = ['HESLB'];
  Object.defineProperty(services, 'map', {
    value() { called = true; throw new Error('untrusted map function executed'); }
  });
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services });
  assert.equal(called, false);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value.services, ['heslb']);
});

test('fails closed when an order proxy throws during prototype inspection', () => {
  const hostile = new Proxy({}, {
    getPrototypeOf() { throw new Error('untrusted prototype trap'); }
  });
  const result = validateOrderDraft(hostile);
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes('Order could not be safely inspected'));
});

test('fails closed when a service array proxy throws during slot inspection', () => {
  const services = new Proxy(['web'], {
    getOwnPropertyDescriptor(target, key) {
      if (key === '0') throw new Error('untrusted descriptor trap');
      return Reflect.getOwnPropertyDescriptor(target, key);
    }
  });
  const result = validateOrderDraft({ customerName: 'John', phone: '255698170989', services });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes('Order could not be safely inspected'));
});
