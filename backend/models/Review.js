const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    productSlug: { type: String, required: true, index: true },
    userId: { type: String, default: null },
    authorName: { type: String, required: true, trim: true },
    city: { type: String, default: 'Andhra Pradesh' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true },
    comment: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: '' },
    verifiedPurchase: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
