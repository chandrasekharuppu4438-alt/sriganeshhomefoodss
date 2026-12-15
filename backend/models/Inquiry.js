const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    occasion: { type: String, default: 'Bulk / Function Order' },
    estimatedQty: { type: String, default: '' },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['New', 'Contacted', 'Closed'], default: 'New' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inquiry', inquirySchema);
