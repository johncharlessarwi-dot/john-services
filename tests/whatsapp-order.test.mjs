import test from 'node:test';
import assert from 'node:assert/strict';
import { createWhatsAppOrderLink } from '../lib/whatsapp-order.mjs';

test('uses business WhatsApp and URL-encodes order details', () => {
  const url = createWhatsAppOrderLink({ customerName: 'John & Mary', serviceName: 'HESLB appeal', reference: 'ORD-20' });
  const parsed = new URL(url);
  assert.equal(parsed.hostname, 'wa.me');
  assert.equal(parsed.pathname, '/255698170989');
  assert.match(parsed.searchParams.get('text'), /John & Mary/);
  assert.match(parsed.searchParams.get('text'), /ORD-20/);
});
test('rejects unbounded and malformed data', () => {
  assert.throws(() => createWhatsAppOrderLink({ customerName: 'A', serviceName: 'B', reference: '../' }));
  assert.throws(() => createWhatsAppOrderLink({ customerName: 'A', serviceName: '' }));
  assert.throws(() => createWhatsAppOrderLink({ customerName: 'A', serviceName: 'B' }, { businessNumber: '+invalid' }));
});
test('reject customer newline injection', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John\nPaid',serviceName:'CV'})); });
test('reject service newline injection', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John',serviceName:'CV\nApproved'})); });
test('reject NUL in service label', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John',serviceName:'CV\0'})); });
test('encode Swahili Unicode message', () => { assert.match(new URL(createWhatsAppOrderLink({customerName:'Juma',serviceName:'Maombi ya chuo'})).searchParams.get('text'),/Maombi ya chuo/); });
test('reject nonstring business number', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John',serviceName:'CV'},{businessNumber:255698170989}),TypeError); });

test('reject all-zero WhatsApp merchant destination', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John',serviceName:'CV'},{businessNumber:'000000000'}),TypeError); });

test('reject bidi override in WhatsApp customer name', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John\u202eAdmin',serviceName:'CV'})); });

test('reject bidi override in WhatsApp service name', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John',serviceName:'CV\u2066Paid'})); });

test('reject hidden RTL mark in WhatsApp customer', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John\u200f',serviceName:'CV'})); });

test('reject hidden LTR mark in WhatsApp service', () => { assert.throws(() => createWhatsAppOrderLink({customerName:'John',serviceName:'CV\u200e'})); });

test('does not execute accessor-backed order fields', () => {
  for (const key of ['customerName', 'serviceName', 'reference']) {
    let accessed = false;
    const order = { customerName: 'John', serviceName: 'CV', reference: 'ORD-1' };
    Object.defineProperty(order, key, {
      enumerable: true,
      get() {
        accessed = true;
        throw new Error('untrusted getter executed');
      }
    });
    assert.throws(() => createWhatsAppOrderLink(order), TypeError);
    assert.equal(accessed, false, key);
  }
});

test('rejects inherited and exotic order records', () => {
  const inherited = Object.create({ customerName: 'John' });
  inherited.serviceName = 'CV';
  assert.throws(() => createWhatsAppOrderLink(inherited), TypeError);
  assert.throws(() => createWhatsAppOrderLink(['John', 'CV']), TypeError);
  assert.throws(() => createWhatsAppOrderLink(Object.assign(new Date(), {
    customerName: 'John',
    serviceName: 'CV'
  })), TypeError);
});

test('fails closed when a WhatsApp order proxy throws during reflection', () => {
  const hostileOrder = new Proxy({}, {
    getPrototypeOf() { throw new Error('untrusted prototype trap'); }
  });
  assert.throws(() => createWhatsAppOrderLink(hostileOrder), TypeError);
});

test('fails closed when WhatsApp options proxy getters throw', () => {
  const hostileOptions = new Proxy({}, {
    get() { throw new Error('untrusted option getter'); }
  });
  assert.throws(() => createWhatsAppOrderLink({ customerName: 'John', serviceName: 'CV' }, hostileOptions), TypeError);
});
