import assert from 'node:assert/strict'
import test from 'node:test'
import { createInvoiceHtml } from '../src/invoice.js'

test('printable invoice escapes untrusted order content and renders parcel details', () => {
  const html = createInvoiceHtml({
    id: 'BMS-123',
    customer: '<img src=x onerror=alert(1)>',
    phone: '01700000000',
    address: 'House 1, Dhaka',
    status: 'Processing',
    paymentMethod: 'Cash on Delivery',
    createdAt: '2026-01-01T00:00:00.000Z',
    items: [{ name: 'Tea & <cookies>', price: 250, quantity: 2 }],
    total: 500,
  }, 'data:image/png;base64,abc')

  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.match(html, /Tea &amp; &lt;cookies&gt;/)
  assert.match(html, /৳500/)
  assert.match(html, /Parcel label/)
  assert.match(html, /data:image\/png;base64,abc/)
})
