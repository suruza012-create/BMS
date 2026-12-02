const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

export const createInvoiceHtml = (order, qrCode, storeName = 'BMS') => {
  const rows = (order.items || []).map((item) => {
    const quantity = Number(item.quantity) || 1
    const unitPrice = Number(item.price) || 0
    return `<tr><td>${escapeHtml(item.name)}</td><td>${quantity}</td><td>৳${unitPrice.toLocaleString('en-BD')}</td><td>৳${(unitPrice * quantity).toLocaleString('en-BD')}</td></tr>`
  }).join('')
  const deliveryAddress = order.fulfillmentMethod === 'pickup'
    ? order.pickupPointName || order.address
    : order.address

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(storeName)} · ${escapeHtml(order.id)}</title>
  <style>
    *{box-sizing:border-box}body{font:14px Arial,sans-serif;color:#17221e;margin:24px}
    h1,h2,p{margin:0 0 10px}header{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #16845b;padding-bottom:16px}
    .muted{color:#64736c}.meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:18px 0}
    table{width:100%;border-collapse:collapse;margin:18px 0}th,td{text-align:left;padding:9px;border-bottom:1px solid #dce5df}
    th{background:#f1f7f3}.total{text-align:right;font-size:18px;font-weight:bold;margin:16px 0}
    .label{page-break-before:always;min-height:250px;max-width:760px;margin:50px auto;border:2px dashed #77877e;padding:24px;display:grid;grid-template-columns:1fr 150px;gap:20px;align-items:center}
    .label img{width:140px;height:140px}.order-id{font-size:24px;font-weight:bold;letter-spacing:1px;margin:18px 0}
    @media print{body{margin:12mm}.label{margin:0;page-break-before:always}}
  </style>
</head>
<body>
  <header><div><h1>${escapeHtml(storeName)}</h1><p class="muted">Order invoice</p></div><div><strong>Order ${escapeHtml(order.id)}</strong><p>${escapeHtml(new Date(order.createdAt || Date.now()).toLocaleString())}</p></div></header>
  <section class="meta">
    <div><strong>Customer</strong><p>${escapeHtml(order.customer)}</p><p>${escapeHtml(order.phone)}</p></div>
    <div><strong>Delivery</strong><p>${escapeHtml(deliveryAddress)}</p><p>${escapeHtml(order.fulfillmentMethod === 'pickup' ? 'Pickup' : 'Home delivery')}</p><p>${escapeHtml(order.deliveryArea)}</p>${order.openBoxDelivery ? '<p>Open-box delivery requested</p>' : ''}</div>
  </section>
  <table><thead><tr><th>Product</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="total">Total: ৳${(Number(order.total) || 0).toLocaleString('en-BD')}</p>
  <p class="muted">Payment: ${escapeHtml(order.paymentMethod || 'Cash on Delivery')} · Status: ${escapeHtml(order.status)}</p>
  <section class="label">
    <div><h2>Parcel label</h2><p class="order-id">${escapeHtml(order.id)}</p><strong>${escapeHtml(order.customer)}</strong><p>${escapeHtml(order.phone)}</p><p>${escapeHtml(deliveryAddress)}</p></div>
    <img src="${escapeHtml(qrCode)}" alt="QR code for order ${escapeHtml(order.id)}">
  </section>
  <script>window.addEventListener('load',()=>window.print())</script>
</body>
</html>`
}
