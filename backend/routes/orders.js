const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const store = require('../services/dataStore');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');
const { orderLimiter } = require('../middleware/securityShield');

const router = express.Router();

const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || '919948724440';
const RECEIPTS_DIR = path.join(__dirname, '..', 'public', 'uploads', 'receipts');

function calculateDiscount(coupon, subtotal) {
  if (!coupon || subtotal < (coupon.minOrder || 0)) return 0;
  if (coupon.discountType === 'percent') {
    const raw = Math.round((subtotal * coupon.value) / 100);
    return Math.min(raw, coupon.maxDiscount || raw);
  }
  return Math.min(coupon.value, subtotal);
}

function buildCustomerToOwnerWhatsAppUrl(order) {
  const lines = order.items.map(
    (it, idx) => `${idx + 1}. ${it.name} (${it.size}) × ${it.qty} = ₹${it.lineTotal.toLocaleString('en-IN')}`
  );
  const msg = [
    `Namaskaram Sri Ganesh Home Foods! 🙏`,
    `Order Request Ref: *${order.requestRef}*`,
    `I would like to order these items:`,
    '',
    ...lines,
    '',
    `Subtotal: ₹${order.subtotal.toLocaleString('en-IN')}`,
    order.discount ? `Discount (${order.couponCode}): -₹${order.discount.toLocaleString('en-IN')}` : '',
    `Delivery Charge: ${order.shippingCharge === 0 ? 'FREE' : `₹${order.shippingCharge}`}`,
    `*Total Payable: ₹${order.totalAmount.toLocaleString('en-IN')}*`,
    '',
    `Customer: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Delivery: ${order.deliveryMethod}`,
    `Address: ${order.customer.address}, ${order.customer.city}, ${order.customer.state || ''} - ${order.customer.pincode}`,
    order.notes ? `Notes: ${order.notes}` : '',
    '',
    `Please send your Payment QR code here so I can pay, share the receipt & submit the screenshot on the website to get my Order ID!`,
  ]
    .filter((x, i, a) => !(x === '' && a[i - 1] === ''))
    .join('\n');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function buildReceiptSubmittedWhatsAppUrl(order) {
  const msg = [
    `Namaskaram Sri Ganesh Home Foods! 🙏`,
    `I have paid *₹${order.totalAmount.toLocaleString('en-IN')}* via your QR code for Request *${order.requestRef}* and uploaded my payment receipt screenshot in the website cart.`,
    order.paymentReceipt?.utrNumber ? `UTR / Ref: ${order.paymentReceipt.utrNumber}` : '',
    `Please verify and send my Official Order ID here so I can generate my Tracking ID on the website!`,
  ]
    .filter(Boolean)
    .join('\n');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function buildOwnerToCustomerWhatsAppUrl(order, ownerOrderId, trackingId = '') {
  const digits = String(order.customer.phone || '').replace(/\D/g, '');
  const phoneWithCountry = digits.length === 10 ? `91${digits}` : digits;
  const msg = [
    `Namaskaram ${order.customer.name}! 🙏`,
    `Thank you for choosing *Sri Ganesh Home Foods* (Koppuravuru)!`,
    `Your order has been *ACCEPTED & CONFIRMED* ✅ (Payment Verified: ₹${order.totalAmount.toLocaleString('en-IN')}).`,
    `Your freshly made order will be delivered in *3 to 5 days* time period through delivery. 🚚`,
    '',
    `Official Order ID: *${ownerOrderId}*`,
    trackingId ? `Website Tracking ID: *${trackingId}*` : '',
    '',
    `👉 Enter your Order ID (*${ownerOrderId}*) on https://sriganeshhomefoods.in/track to view live *Confirmed → Preparation → Dispatched* status updates!`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(msg)}`;
}

// POST /api/orders -> Step 1: Create pending WhatsApp QR order & return WhatsApp link
router.post('/', orderLimiter, optionalAuth, async (req, res, next) => {
  try {
    const { items, customer, deliveryMethod, couponCode, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }
    if (!customer || !customer.name || !customer.phone || !customer.address || !customer.city || !customer.pincode) {
      return res.status(400).json({ message: 'Complete delivery details are required.' });
    }

    const validatedItems = [];
    let subtotal = 0;

    for (const reqItem of items) {
      const product = await store.getProductBySlugOrId(reqItem.slug || reqItem.productId);
      if (!product) {
        return res.status(400).json({ message: `Product not found: ${reqItem.slug || reqItem.productId}` });
      }
      const variant = (product.variants || []).find((v) => v.size === reqItem.size) || product.variants[0];
      const qty = Math.max(1, Math.min(50, Number(reqItem.qty) || 1));
      const lineTotal = variant.price * qty;
      subtotal += lineTotal;
      validatedItems.push({
        productId: String(product._id),
        slug: product.slug,
        name: product.name,
        teluguName: product.teluguName || '',
        image: product.image,
        size: variant.size,
        price: variant.price,
        qty,
        lineTotal,
      });
    }

    let discount = 0;
    let appliedCode = '';
    if (couponCode) {
      const coupon = await store.findCouponByCode(couponCode);
      if (coupon && subtotal >= (coupon.minOrder || 0)) {
        discount = calculateDiscount(coupon, subtotal);
        appliedCode = coupon.code;
      }
    }

    const method = deliveryMethod === 'Self pickup at Koppuravuru' ? 'Self pickup at Koppuravuru' : 'Courier delivery';
    const shippingCharge = method === 'Self pickup at Koppuravuru' ? 0 : subtotal - discount >= 999 ? 0 : 80;
    const totalAmount = Math.max(0, subtotal - discount + shippingCharge);

    const existingOrders = await store.listOrders();
    const maxSeq = existingOrders.reduce((max, o) => {
      const m = String(o.requestRef || '').match(/^REQ-(\d+)/i);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 1000);
    const randTag = crypto.randomBytes(2).toString('hex').toUpperCase();
    const requestRef = `REQ-${maxSeq + 1}-${randTag}`;

    const orderPayload = {
      requestRef,
      orderNumber: '', // Issued by pickle owner after verifying payment receipt
      trackingId: '', // Unlocked on website after customer enters Owner Order ID
      trackingClaimed: false,
      userId: req.user ? String(req.user._id) : null,
      customer: {
        name: customer.name.trim(),
        email: (customer.email || req.user?.email || '').trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        state: (customer.state || 'Andhra Pradesh').trim(),
        pincode: String(customer.pincode).trim(),
      },
      items: validatedItems,
      subtotal,
      discount,
      couponCode: appliedCode,
      shippingCharge,
      totalAmount,
      deliveryMethod: method,
      paymentMethod: 'WhatsApp QR',
      paymentStatus: 'Awaiting QR & Payment',
      paymentReceipt: {
        imageUrl: '',
        utrNumber: '',
        submittedAt: null,
      },
      orderStatus: 'Awaiting Payment',
      notes: (notes || '').trim(),
      timeline: [
        {
          status: 'Awaiting Payment',
          note: `Order items sent to Sri Ganesh owner on WhatsApp (Ref: ${requestRef}). Waiting for QR payment & screenshot upload.`,
          at: new Date().toISOString(),
        },
      ],
    };

    orderPayload.whatsappUrl = buildCustomerToOwnerWhatsAppUrl(orderPayload);

    const created = await store.createOrder(orderPayload);
    res.status(201).json({ order: created });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:idOrRef/receipt -> Step 2: Submit payment receipt screenshot from Cart / Checkout
router.post('/:idOrRef/receipt', orderLimiter, async (req, res, next) => {
  try {
    const { imageData, utrNumber } = req.body;
    if (!imageData || typeof imageData !== 'string' || !imageData.startsWith('data:image/')) {
      return res.status(400).json({ message: 'Please upload a valid payment receipt screenshot image (PNG/JPG/WEBP).' });
    }

    const match = imageData.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ message: 'Unsupported image format. Please upload PNG, JPG, or WEBP.' });
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 8 * 1024 * 1024) {
      return res.status(400).json({ message: 'Receipt image is too large (max 8 MB).' });
    }

    // Persist receipt screenshot directly in MongoDB (survives Render restarts/redeploys!)
    // Also save local copy when running in dev mode for convenience
    if (process.env.NODE_ENV !== 'production') {
      try {
        if (!fs.existsSync(RECEIPTS_DIR)) {
          fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
        }
        const safeRef = String(req.params.idOrRef).replace(/[^a-zA-Z0-9_-]/g, '');
        const fileName = `receipt-${safeRef}-${Date.now()}.${ext}`;
        fs.writeFileSync(path.join(RECEIPTS_DIR, fileName), buffer);
      } catch {
        // non-fatal on ephemeral filesystems
      }
    }

    const imageUrl = imageData;
    const updated = await store.submitOrderReceipt(req.params.idOrRef, {
      imageUrl,
      utrNumber: (utrNumber || '').trim(),
    });
    if (!updated) {
      return res.status(404).json({ message: 'Order request not found.' });
    }

    res.json({
      order: updated,
      receiptWhatsappUrl: buildReceiptSubmittedWhatsAppUrl(updated),
      message: 'Payment receipt screenshot submitted! Once the owner verifies it, enter the Order ID they send you on WhatsApp.',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/request/:idOrRef -> Fetch pending request status for Cart/Checkout
router.get('/request/:idOrRef', async (req, res, next) => {
  try {
    const order = await store.findOrderByNumber(req.params.idOrRef);
    if (!order) return res.status(404).json({ message: 'Order request not found.' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/claim-tracking -> Step 4: Customer enters Owner's WhatsApp Order ID to get Website Tracking ID
router.post('/claim-tracking', async (req, res, next) => {
  try {
    const { orderId, requestRef } = req.body;
    if (!orderId || String(orderId).trim().length < 3) {
      return res.status(400).json({ message: 'Please enter a valid Order ID sent by the pickle owner on WhatsApp.' });
    }
    const order = await store.claimTrackingByOwnerOrderId(orderId, requestRef);
    if (!order) {
      return res.status(404).json({
        message: 'Order ID not found. Please check the Order ID sent by the owner on WhatsApp (or your Request Ref).',
      });
    }
    res.json({
      order,
      trackingId: order.trackingId,
      message: `Verified! Your Website Tracking ID is ${order.trackingId}.`,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await store.listOrders({ userId: req.user._id });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/track/:code -> Track by Tracking ID (TRK-SGHF-...) or Owner Order ID (SGHF-...)
router.get('/track/:code', async (req, res, next) => {
  try {
    const order = await store.findOrderByNumber(req.params.code);
    if (!order) {
      return res.status(404).json({
        message: 'No order found for that Tracking ID / Order ID. Try TRK-SGHF-841001 or SGHF-2026-1001.',
      });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// Admin: GET /api/orders
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const orders = await store.listOrders({ status: req.query.status });
    res.json({ count: orders.length, orders });
  } catch (err) {
    next(err);
  }
});

// Admin: POST /api/orders/:id/verify-payment -> Owner verifies receipt screenshot & issues Official Order ID + Tracking ID
router.post('/:id/verify-payment', protect, adminOnly, async (req, res, next) => {
  try {
    const existing = await store.findOrderByNumber(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Order not found.' });

    const allOrders = await store.listOrders();
    const maxOrderSeq = allOrders.reduce((max, o) => {
      const m = String(o.orderNumber || '').match(/(\d+)$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 1000);
    const defaultOrderId = `SGHF-${new Date().getFullYear()}-${maxOrderSeq + 1}`;
    const ownerOrderId = (req.body.ownerOrderId || existing.orderNumber || defaultOrderId).trim().toUpperCase();
    const trackingId =
      existing.trackingId ||
      `TRK-SGHF-${Math.floor(100000 + Math.random() * 900000)}`;

    const ownerReplyWhatsappUrl = buildOwnerToCustomerWhatsAppUrl(existing, ownerOrderId, trackingId);

    const updated = await store.verifyOrderPayment(req.params.id, {
      ownerOrderId,
      trackingId,
      ownerReplyWhatsappUrl,
      note:
        req.body.note ||
        `Thank you for choosing Sri Ganesh Home Foods! Order accepted & confirmed (${ownerOrderId}). Delivery in 3 to 5 days.`,
    });

    res.json({
      order: updated,
      ownerOrderId,
      trackingId,
      ownerReplyWhatsappUrl,
      message: `Payment verified! Send Order ID ${ownerOrderId} to ${updated.customer.name} on WhatsApp.`,
    });
  } catch (err) {
    next(err);
  }
});

// Admin: PATCH /api/orders/:id/status
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { orderStatus, note, paymentStatus } = req.body;
    const allowed = [
      'Awaiting Payment',
      'Receipt Submitted',
      'Placed',
      'Confirmed',
      'Preparing',
      'Packed',
      'Dispatched',
      'Delivered',
      'Cancelled',
    ];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }
    const defaultNotes = {
      Confirmed:
        'Thank you for choosing Sri Ganesh Home Foods! Your order is accepted & confirmed and will be delivered in 3 to 5 days via delivery.',
      Preparing:
        'Fresh preparation has started in our Koppuravuru home kitchen! Your pickles/snacks are being crafted in small batches.',
      Packed:
        'Your jars have been hygienically double-sealed in leak-proof food-grade packaging and are ready for dispatch.',
      Dispatched:
        'Your order has been handed over to our delivery partner and is on its way to you (delivery within 3 to 5 days).',
      Delivered:
        'Order delivered! Thank you for choosing Sri Ganesh Home Foods — enjoy authentic homemade Andhra taste.',
    };
    const finalNote = (note && note.trim()) || defaultNotes[orderStatus] || `Order status updated to ${orderStatus}`;
    const updated = await store.updateOrderStatus(req.params.id, orderStatus, finalNote, paymentStatus);
    if (!updated) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
