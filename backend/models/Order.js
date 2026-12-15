const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    teluguName: { type: String, default: '' },
    image: { type: String, default: '' },
    size: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    requestRef: { type: String, required: true, unique: true },
    orderNumber: { type: String, default: '' }, // Official Order ID issued by pickle owner on WhatsApp
    trackingId: { type: String, default: '' }, // Website Tracking ID unlocked after entering Owner Order ID
    trackingClaimed: { type: Boolean, default: false },
    userId: { type: String, default: null },
    customer: {
      name: { type: String, required: true },
      email: { type: String, default: '' },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, default: 'Andhra Pradesh' },
      pincode: { type: String, required: true },
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: '' },
    shippingCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    deliveryMethod: {
      type: String,
      enum: ['Courier delivery', 'Self pickup at Koppuravuru'],
      default: 'Courier delivery',
    },
    paymentMethod: {
      type: String,
      enum: ['WhatsApp QR', 'UPI', 'COD', 'Card', 'WhatsApp Confirm'],
      default: 'WhatsApp QR',
    },
    paymentStatus: {
      type: String,
      enum: ['Awaiting QR & Payment', 'Receipt Submitted', 'Verified & Paid', 'Pending', 'Paid'],
      default: 'Awaiting QR & Payment',
    },
    paymentReceipt: {
      imageUrl: { type: String, default: '' },
      utrNumber: { type: String, default: '' },
      submittedAt: { type: Date, default: null },
    },
    orderStatus: {
      type: String,
      enum: [
        'Awaiting Payment',
        'Receipt Submitted',
        'Placed',
        'Confirmed',
        'Preparing',
        'Packed',
        'Dispatched',
        'Delivered',
        'Cancelled',
      ],
      default: 'Awaiting Payment',
    },
    notes: { type: String, default: '' },
    timeline: [timelineSchema],
    whatsappUrl: { type: String, default: '' },
    ownerReplyWhatsappUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
