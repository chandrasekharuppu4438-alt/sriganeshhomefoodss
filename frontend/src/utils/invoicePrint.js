import { rupee, formatDateTime } from './format';

function esc(str) {
  return String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}

export function printOrderInvoice(order) {
  if (!order) return;

  const invoiceNo = order.orderNumber || order.requestRef || 'SGHF-INV';
  const rowsHtml = (order.items || [])
    .map(
      (it, idx) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #eadcc5;">${idx + 1}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #eadcc5;">
          <strong>${esc(it.name)}</strong>${it.teluguName ? ` <span style="color:#8f1d14;">(${esc(it.teluguName)})</span>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #eadcc5;text-align:center;">${esc(it.size)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #eadcc5;text-align:center;">${it.qty}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #eadcc5;text-align:right;">${rupee(it.price)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #eadcc5;text-align:right;"><strong>${rupee(it.lineTotal)}</strong></td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${esc(invoiceNo)} - Sri Ganesh Home Foods</title>
  <style>
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #26120d; margin: 0; padding: 28px; background: #fbf4e6; }
    .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #e7d4b5; border-radius: 16px; padding: 32px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #8f1d14; padding-bottom: 18px; margin-bottom: 22px; }
    .brand h1 { margin: 0; color: #8f1d14; font-size: 26px; }
    .brand p { margin: 4px 0 0; font-size: 12px; color: #6b5348; }
    .meta { text-align: right; font-size: 12px; line-height: 1.6; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 22px; }
    .box { background: #fbf4e6; border-radius: 10px; padding: 14px; font-size: 13px; line-height: 1.55; }
    .box h3 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #8f1d14; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th { background: #26120d; color: #fde9c4; text-align: left; padding: 10px 8px; font-size: 12px; }
    .totals { width: 290px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
    .grand { border-top: 2px solid #8f1d14; margin-top: 6px; padding-top: 10px !important; font-size: 17px; font-weight: 800; color: #8f1d14; }
    .stamp { display: inline-block; margin-top: 10px; padding: 5px 12px; border-radius: 999px; border: 1.5px solid #2f5b34; color: #2f5b34; font-weight: 700; font-size: 11px; text-transform: uppercase; }
    .foot { margin-top: 28px; padding-top: 14px; border-top: 1px dashed #d8c2a0; text-align: center; font-size: 11px; color: #6b5348; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: 0; border-radius: 0; padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div class="brand">
        <h1>Sri Ganesh Home Foods</h1>
        <p>శ్రీ గణేష్ హోమ్ ఫుడ్స్ · Authentic Homemade Andhra Pickles, Snacks &amp; Podis</p>
        <p>Koppuravuru, Guntur District, Andhra Pradesh — 522508 · Phone/WhatsApp: +91 99487 24440</p>
        <p>Website: https://www.sriganeshhomefoods.in</p>
      </div>
      <div class="meta">
        <div><strong>TAX / ORDER INVOICE</strong></div>
        <div>Order ID: <strong>${esc(invoiceNo)}</strong></div>
        ${order.trackingId ? `<div>Tracking ID: <strong>${esc(order.trackingId)}</strong></div>` : ''}
        <div>Date: ${esc(formatDateTime(order.createdAt))}</div>
        <div class="stamp">${esc(order.orderStatus)} · ${esc(order.paymentStatus)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h3>Billed &amp; Shipped To</h3>
        <strong>${esc(order.customer?.name)}</strong><br/>
        Phone: ${esc(order.customer?.phone)}<br/>
        ${order.customer?.email ? `Email: ${esc(order.customer.email)}<br/>` : ''}
        ${esc(order.customer?.address)}<br/>
        ${esc(order.customer?.city)}, ${esc(order.customer?.state)} — ${esc(order.customer?.pincode)}
      </div>
      <div class="box">
        <h3>Delivery &amp; Payment Details</h3>
        Delivery Method: <strong>${esc(order.deliveryMethod)}</strong><br/>
        Payment Mode: <strong>${esc(order.paymentMethod || 'WhatsApp QR')}</strong><br/>
        ${order.paymentReceipt?.utrNumber ? `UTR / Ref: <strong>${esc(order.paymentReceipt.utrNumber)}</strong><br/>` : ''}
        Estimated Delivery: <strong>3 to 5 Days</strong><br/>
        ${order.notes ? `Kitchen Note: <em>${esc(order.notes)}</em>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:36px;">#</th>
          <th>Item Description</th>
          <th style="text-align:center;">Weight</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Rate</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="totals">
      <div><span>Items Subtotal</span><span>${rupee(order.subtotal)}</span></div>
      ${order.discount ? `<div style="color:#2f5b34;"><span>Discount (${esc(order.couponCode || 'Promo')})</span><span>−${rupee(order.discount)}</span></div>` : ''}
      <div><span>Courier / Shipping</span><span>${order.shippingCharge === 0 ? 'FREE' : rupee(order.shippingCharge)}</span></div>
      <div class="grand"><span>Grand Total</span><span>${rupee(order.totalAmount)}</span></div>
      <div style="font-size:11px;color:#6b5348;"><span>(Inclusive of all homemade packaging)</span></div>
    </div>

    <div class="foot">
      <p><strong>Thank you for choosing Sri Ganesh Home Foods!</strong> Your order will be freshly prepared &amp; delivered in 3 to 5 days.</p>
      <p>Always store pickles in an airtight jar and serve with a clean, dry spoon for lasting freshness.</p>
      <button class="no-print" onclick="window.print()" style="margin-top:12px;padding:10px 22px;border-radius:999px;border:0;background:#8f1d14;color:#fff;font-weight:700;cursor:pointer;">Print / Save as PDF</button>
    </div>
  </div>
  <script>window.onload = () => setTimeout(() => window.print(), 300);</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=750');
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
